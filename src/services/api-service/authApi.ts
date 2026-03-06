import {
  LoginRequest,
  LoginResponse,
  otpRequest,
  RegisterRequest,
  RegisterResponse,
  User,
} from "@/interfaces/auth.interface";
import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "..";


export const apiSlice = createApi({
  reducerPath: "apiSlice",
  tagTypes: ["User"],
  baseQuery: baseQueryWithReauth,
  keepUnusedDataFor: 0,
  refetchOnMountOrArgChange: true,
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
    }),
    register: builder.mutation<RegisterResponse, RegisterRequest>({
      query: (data) => ({
        url: "/auth/register",
        method: "POST",
        body: data,
      }),
    }),
    magicLinkRequest: builder.mutation<void, { email: string }>({
      query: (data) => ({
        url: "/auth/magic-link/request",
        method: "POST",
        body: data,
      }),
    }),
    magicLinkVerify: builder.mutation<LoginResponse, { token: string }>({
      query: (data) => ({
        url: "/auth/magic-link/verify",
        method: "POST",
        body: data,
      }),
    }),
    googleCallback: builder.mutation<LoginResponse, { code: string; redirect_uri: string }>({
      query: (data) => ({
        url: "/auth/google/callback",
        method: "POST",
        body: data,
      }),
    }),
    googleToken: builder.mutation<LoginResponse, { accessToken: string }>({
      query: (data) => ({
        url: "/auth/google/token",
        method: "POST",
        body: data,
      }),
    }),
    otpLinkRequest:builder.mutation<void,{email:string}>({
      query:(data)=>({
        url:"/auth/otp/request",
        method:"POST",
        body:data,
      })
    }),
    otpLinkVerify:builder.mutation<LoginResponse,otpRequest>({
      query:(data)=>({
        url:"/auth/otp/verify",
        method:"POST",
        body:data,
      })
    }),
    forgotPassword: builder.mutation<void, { email: string }>({
      query: (data) => ({
        url: "/auth/forgot-password",
        method: "POST",
        body: data,
      }),
    }),
    resetPassword: builder.mutation<void, { token: string; newPassword: string }>({
      query: (data) => ({
        url: "/auth/reset-password",
        method: "POST",
        body: data,
      }),
    }),
    getUserDetails: builder.query<User[], void>({
      query: () => ({
        url: "/auth/userdetails",
        method: "GET",
      }),
    }),
    logout: builder.mutation<void, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useMagicLinkRequestMutation, useMagicLinkVerifyMutation, useGoogleCallbackMutation, useGoogleTokenMutation, useOtpLinkRequestMutation, useOtpLinkVerifyMutation, useForgotPasswordMutation, useResetPasswordMutation, useGetUserDetailsQuery, useLogoutMutation } = apiSlice;
