"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { setCookie } from "cookies-next";
import { useDispatch } from "react-redux";
import { setCredentials } from "@/store/slices/authSlice";
import {
  useLoginMutation,
  useMagicLinkRequestMutation,
} from "@/services/api-service/authApi";
import { loginSchema } from "@/schemas/login";
import type { LoginRequest } from "@/interfaces/auth.interface";

export default function Login() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [login, { isLoading, error, reset: resetMutation }] =
    useLoginMutation();
  const [magicLinkRequest] = useMagicLinkRequestMutation();

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<LoginRequest>({
    resolver: yupResolver(loginSchema),
  });

  const handleContinueWithEmail = async () => {
    const email = getValues("email");
    await magicLinkRequest({ email }).unwrap();
  };

  const onSubmit = async (data: LoginRequest) => {
    try {
      const result = await login(data).unwrap();
      dispatch(setCredentials(result));
      setCookie("token", result.accessToken);
      setCookie("refreshToken", result.refreshToken);
      router.push("/dashboard");
    } catch (err) {
      console.error("Login failed:", err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-md p-8 space-y-6">
        <h1 className="text-2xl font-bold text-center text-gray-800">
          Sign In
        </h1>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1">
            <Label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700"
            >
              Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter the Email"
              {...register("email", {
                onChange: () => error && resetMutation(),
              })}
            />
            {errors.email && (
              <p className="text-xs text-red-500">{errors.email.message}</p>
            )}
          </div>
          <div className="space-y-1">
            <Label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700"
            >
              Password
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter the password"
                {...register("password", {
                  onChange: () => error && resetMutation(),
                })}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-red-500">{errors.password.message}</p>
            )}
          </div>
          {error && (
            <p className="text-sm text-red-500 text-center">
              Invalid email or password.
            </p>
          )}
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors cursor-pointer"
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </Button>
        </form>
        <p className="text-sm text-center text-gray-600">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="text-blue-600 hover:underline font-medium"
          >
            Sign up
          </Link>
        </p>
        <Button
          id="magic-link"
          type="button"
          onClick={handleContinueWithEmail}
          className="w-full py-2 px-4 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-lg transition-colors cursor-pointer"
        >
          Continue with Email
        </Button>
        <Button
          type="button"
          onClick={() => {
            const params = new URLSearchParams({
              client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
              redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/google`,
              response_type: "token",
              scope: "openid email profile",
            });
            window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
          }}
          className="w-full py-2 px-4 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-lg transition-colors cursor-pointer"
        >
          Continue with Google
        </Button>
      </div>
    </div>
  );
}
