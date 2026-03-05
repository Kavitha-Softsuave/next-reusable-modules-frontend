"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getCookie, setCookie } from "cookies-next";
import { useDispatch } from "react-redux";
import { setCredentials } from "@/store/slices/authSlice";
import { useMagicLinkVerifyMutation } from "@/services/api-service/authApi";

export default function MagicLinkVerify() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useDispatch();
  const [magicLinkVerify] = useMagicLinkVerifyMutation();

  useEffect(() => {
    const authToken = getCookie("token");

    if (authToken) {
      router.replace("/dashboard");
      return;
    }

    const token = searchParams.get("token");

    if (!token) {
      router.replace("/login");
      return;
    }

    magicLinkVerify({ token })
      .unwrap()
      .then((result) => {
        dispatch(setCredentials(result));
        setCookie("token", result.accessToken);
        setCookie("refreshToken", result.refreshToken);
        router.replace("/dashboard");
      })
      .catch(() => router.replace("/login"));
  }, [dispatch, magicLinkVerify, router, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <p className="text-gray-600 text-sm">Verifying your link...</p>
    </div>
  );
}
