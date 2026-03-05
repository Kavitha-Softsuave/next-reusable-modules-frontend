import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query";
import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { getCookie, setCookie } from "cookies-next";

type AuthState = { user?: { token?: { accessToken?: string } } };

const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as AuthState;
    const reduxToken = state.user?.token?.accessToken;
    const cookieToken = getCookie("token");

    const token = reduxToken || cookieToken;

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

export const baseQueryWithReauth: BaseQueryFn<
  FetchArgs | string,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  if (result.error?.status === 401) {
    const refreshToken = getCookie("refreshToken");
    if (refreshToken) {
      const refreshResult = await baseQuery(
        { url: "/auth/refresh", method: "POST", body: { refreshToken } },
        api,
        extraOptions
      );
      if (refreshResult.data) {
        const { accessToken } = refreshResult.data as { accessToken: string };
        setCookie("token", accessToken);
        result = await baseQuery(args, api, extraOptions);
      } else {
        setCookie("token", "");
        setCookie("refreshToken", "");
      }
    }
  }

  return result;
};

