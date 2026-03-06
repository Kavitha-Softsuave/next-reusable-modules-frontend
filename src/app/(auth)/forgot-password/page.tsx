"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import {
  useForgotPasswordMutation,
  useResetPasswordMutation,
} from "@/services/api-service/authApi";

const emailSchema = yup.object({
  email: yup.string().email("Enter a valid email").required("Email is required"),
});

const resetSchema = yup.object({
  token: yup.string().required("Verification token is required"),
  newPassword: yup
    .string()
    .required("New password is required")
    .min(6, "Password must be at least 6 characters"),
});

export default function ForgotPassword() {
  const router = useRouter();
  const [tokenSent, setTokenSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [forgotPassword, { isLoading: isSending }] = useForgotPasswordMutation();
  const [resetPassword, { isLoading: isResetting }] = useResetPasswordMutation();

  const {
    register: registerEmail,
    handleSubmit: handleEmailSubmit,
    formState: { errors: emailErrors },
  } = useForm<{ email: string }>({ resolver: yupResolver(emailSchema) });

  const {
    register: registerReset,
    handleSubmit: handleResetSubmit,
    formState: { errors: resetErrors },
  } = useForm<{ token: string; newPassword: string }>({
    resolver: yupResolver(resetSchema),
  });

  const onEmailSubmit = async (data: { email: string }) => {
    try {
      setErrorMessage("");
      await forgotPassword({ email: data.email }).unwrap();
      setTokenSent(true);
    } catch {
      setErrorMessage("Failed to send reset email. Please try again.");
    }
  };

  const onResetSubmit = async (data: { token: string; newPassword: string }) => {
    try {
      setErrorMessage("");
      await resetPassword({ token: data.token, newPassword: data.newPassword }).unwrap();
      setSuccessMessage("Password reset successfully!");
      setTimeout(() => router.replace("/login"), 1500);
    } catch {
      setErrorMessage("Invalid or expired token. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-md p-8 space-y-6">
        <div className="flex items-center gap-2">
          <button
            onClick={() => router.replace("/login")}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            ←
          </button>
          <h1 className="text-2xl font-bold text-gray-800">
            {tokenSent ? "Reset Password" : "Forgot Password"}
          </h1>
        </div>

        {!tokenSent ? (
          <form onSubmit={handleEmailSubmit(onEmailSubmit)} className="space-y-4">
            <p className="text-sm text-gray-500">
              Enter your email and we will send you a reset token.
            </p>
            <div className="space-y-1">
              <Label htmlFor="fp-email" className="block text-sm font-medium text-gray-700">
                Email
              </Label>
              <Input
                id="fp-email"
                type="email"
                placeholder="Enter your email"
                {...registerEmail("email")}
              />
              {emailErrors.email && (
                <p className="text-xs text-red-500">{emailErrors.email.message}</p>
              )}
            </div>
            {errorMessage && <p className="text-sm text-red-500 text-center">{errorMessage}</p>}
            <Button
              type="submit"
              disabled={isSending}
              className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors cursor-pointer"
            >
              {isSending ? "Sending..." : "Send Reset Token"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleResetSubmit(onResetSubmit)} className="space-y-4">
            <p className="text-sm text-gray-500">
              Enter the token sent to your email and your new password.
            </p>
            <div className="space-y-1">
              <Label htmlFor="reset-token" className="block text-sm font-medium text-gray-700">
                Verification Token
              </Label>
              <Input
                id="reset-token"
                type="text"
                placeholder="Enter verification token"
                {...registerReset("token")}
              />
              {resetErrors.token && (
                <p className="text-xs text-red-500">{resetErrors.token.message}</p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-password" className="block text-sm font-medium text-gray-700">
                New Password
              </Label>
              <div className="relative">
                <Input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter new password"
                  {...registerReset("newPassword")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {resetErrors.newPassword && (
                <p className="text-xs text-red-500">{resetErrors.newPassword.message}</p>
              )}
            </div>
            {errorMessage && <p className="text-sm text-red-500 text-center">{errorMessage}</p>}
            {successMessage && <p className="text-sm text-green-600 text-center">{successMessage}</p>}
            <Button
              type="submit"
              disabled={isResetting || !!successMessage}
              className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors cursor-pointer"
            >
              {isResetting ? "Resetting..." : "Reset Password"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
