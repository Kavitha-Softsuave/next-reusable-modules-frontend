"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { setCookie } from "cookies-next";
import { setCredentials } from "@/store/slices/authSlice";
import { useGoogleTokenMutation } from "@/services/api-service/authApi";

export default function GoogleCallback() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [googleToken] = useGoogleTokenMutation();

  useEffect(() => {
    const hash = globalThis.location.hash.substring(1);
    const params = new URLSearchParams(hash);
    const accessToken = params.get("access_token");

    if (!accessToken) {
      router.replace("/login");
      return;
    }

    googleToken({ accessToken })
      .unwrap()
      .then((result) => {
        dispatch(setCredentials(result));
        setCookie("token", result.accessToken);
        setCookie("refreshToken", result.refreshToken);
        router.replace("/dashboard");
      })
      .catch((err) => {
        console.error("Google sign-in failed:", err);
        router.replace("/login");
      });
  }, [dispatch, googleToken, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <p className="text-gray-600 text-sm">Signing in with Google...</p>
    </div>
  );
}
