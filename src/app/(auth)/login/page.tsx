"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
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
  useOtpLinkRequestMutation,
  useOtpLinkVerifyMutation,
} from "@/services/api-service/authApi";
import { loginSchema } from "@/schemas/login";
import type { LoginRequest } from "@/interfaces/auth.interface";

const emailSchema = yup.object({
  email: yup
    .string()
    .email("Enter a valid email")
    .required("Email is required"),
});

const otpCodeSchema = yup.object({
  code: yup
    .string()
    .typeError("OTP must be a string")
    .required("OTP is required")
    .min(6, "OTP must be a 6-character string")
    .max(6, "OTP must be a 6-character string"),
});

export default function Login() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);

  // Magic link view
  const [magicLinkView, setMagicLinkView] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);

  // OTP view
  const [otpView, setOtpView] = useState(false);
  const [otpEmail, setOtpEmail] = useState("");
  const [otpCodeSent, setOtpCodeSent] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);

  const [login, { isLoading, error, reset: resetMutation }] =
    useLoginMutation();
  const [magicLinkRequest, { isLoading: isMagicLinkLoading }] =
    useMagicLinkRequestMutation();
  const [otpLinkRequest, { isLoading: isOtpRequestLoading }] =
    useOtpLinkRequestMutation();
  const [otpLinkVerify, { isLoading: isOtpVerifyLoading }] =
    useOtpLinkVerifyMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>({
    resolver: yupResolver(loginSchema),
  });

  const {
    register: registerEmail,
    handleSubmit: handleEmailSubmit,
    formState: { errors: emailErrors },
  } = useForm<{ email: string }>({ resolver: yupResolver(emailSchema) });

  const {
    register: registerOtpEmail,
    handleSubmit: handleOtpEmailSubmit,
    formState: { errors: otpEmailErrors },
  } = useForm<{ email: string }>({ resolver: yupResolver(emailSchema) });

  const {
    register: registerCode,
    handleSubmit: handleCodeSubmit,
    formState: { errors: codeErrors },
  } = useForm<{ code: string }>({ resolver: yupResolver(otpCodeSchema) });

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

  const onMagicLinkSubmit = async (data: { email: string }) => {
    try {
      await magicLinkRequest({ email: data.email }).unwrap();
      setMagicLinkSent(true);
    } catch (err) {
      console.error("Magic link request failed:", err);
    }
  };

  const onOtpEmailSubmit = async (data: { email: string }) => {
    try {
      await otpLinkRequest({ email: data.email }).unwrap();
      setOtpEmail(data.email);
      setOtpCodeSent(true);
    } catch (err) {
      console.error("OTP request failed:", err);
    }
  };

  const onOtpCodeSubmit = async (data: { code: string }) => {
    try {
      setOtpError(null);
      const result = await otpLinkVerify({
        email: otpEmail,
        code: data.code,
      }).unwrap();
      dispatch(setCredentials(result));
      setCookie("token", result.accessToken);
      setCookie("refreshToken", result.refreshToken);
      router.replace("/dashboard");
    } catch (err) {
      console.error("OTP verify failed:", err);
      setOtpError("Invalid or expired OTP. Please try again.");
    }
  };

  // Magic link view
  if (magicLinkView) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-md p-8 space-y-6">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setMagicLinkView(false);
                setMagicLinkSent(false);
              }}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              ←
            </button>
            <h1 className="text-2xl font-bold text-gray-800">
              Sign in with Email
            </h1>
          </div>
          <form
            onSubmit={handleEmailSubmit(onMagicLinkSubmit)}
            className="space-y-4"
          >
            <div className="space-y-1">
              <Label
                htmlFor="magic-email"
                className="block text-sm font-medium text-gray-700"
              >
                Email
              </Label>
              <Input
                id="magic-email"
                type="email"
                placeholder="Enter your email"
                {...registerEmail("email")}
              />
              {emailErrors.email && (
                <p className="text-xs text-red-500">
                  {emailErrors.email.message}
                </p>
              )}
            </div>
            {magicLinkSent && (
              <p className="text-sm text-green-600 text-center">
                A login link has been sent to your mail, please check.
              </p>
            )}
            <Button
              type="submit"
              disabled={isMagicLinkLoading || magicLinkSent}
              className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors cursor-pointer"
            >
              {isMagicLinkLoading ? "Sending..." : "Submit"}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  // OTP view
  if (otpView) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-md p-8 space-y-6">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setOtpView(false);
                setOtpCodeSent(false);
                setOtpEmail("");
                setOtpError(null);
              }}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              ←
            </button>
            <h1 className="text-2xl font-bold text-gray-800">
              {otpCodeSent ? "Enter OTP" : "Sign in with OTP"}
            </h1>
          </div>

          {!otpCodeSent ? (
            <form
              onSubmit={handleOtpEmailSubmit(onOtpEmailSubmit)}
              className="space-y-4"
            >
              <div className="space-y-1">
                <Label
                  htmlFor="otp-email"
                  className="block text-sm font-medium text-gray-700"
                >
                  Email
                </Label>
                <Input
                  id="otp-email"
                  type="email"
                  placeholder="Enter your email"
                  {...registerOtpEmail("email")}
                />
                {otpEmailErrors.email && (
                  <p className="text-xs text-red-500">
                    {otpEmailErrors.email.message}
                  </p>
                )}
              </div>
              <Button
                type="submit"
                disabled={isOtpRequestLoading}
                className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {isOtpRequestLoading ? "Sending..." : "Send OTP"}
              </Button>
            </form>
          ) : (
            <form
              onSubmit={handleCodeSubmit(onOtpCodeSubmit)}
              className="space-y-4"
            >
              <p className="text-sm text-gray-500 text-center">
                OTP sent to{" "}
                <span className="font-medium text-gray-700">{otpEmail}</span>
              </p>
              <div className="space-y-1">
                <Label
                  htmlFor="otp-code"
                  className="block text-sm font-medium text-gray-700"
                >
                  OTP Code
                </Label>
                <Input
                  id="otp-code"
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  {...registerCode("code")}
                />
                {codeErrors.code && (
                  <p className="text-xs text-red-500">
                    {codeErrors.code.message}
                  </p>
                )}
              </div>
              {otpError && (
                <p className="text-sm text-red-500 text-center">{otpError}</p>
              )}
              <Button
                type="submit"
                disabled={isOtpVerifyLoading}
                className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {isOtpVerifyLoading ? "Verifying..." : "Verify OTP"}
              </Button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Main login view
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
            <div className="text-right">
              <Link href="/forgot-password" className="text-xs text-blue-600 hover:underline">
                Forgot password?
              </Link>
            </div>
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
          onClick={() => setMagicLinkView(true)}
          className="w-full py-2 px-4 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-lg transition-colors cursor-pointer"
        >
          Continue with Email
        </Button>
        <Button
          type="button"
          onClick={() => setOtpView(true)}
          className="w-full py-2 px-4 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-lg transition-colors cursor-pointer"
        >
          Continue with OTP
        </Button>
        <Button
          type="button"
          onClick={() => {
            const params = new URLSearchParams({
              client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
              redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/google`,
              response_type: "token",
              scope: "openid email profile",
              prompt: "select_account",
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
