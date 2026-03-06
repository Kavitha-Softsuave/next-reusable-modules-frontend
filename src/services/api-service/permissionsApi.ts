import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "..";
import { permissionRequest, permissionRes } from "@/interfaces/permission.interface";

export const permissionsApiSlice = createApi({
  reducerPath: "permissionsApiSlice",
  tagTypes: ["Permission"],
  baseQuery: baseQueryWithReauth,
  keepUnusedDataFor: 0,
  refetchOnMountOrArgChange: true,
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getPermissions: builder.query<permissionRes[], void>({
      query: () => ({
        url: "/permissions",
        method: "GET",
      }),
      providesTags: ["Permission"],
    }),
    createPermission: builder.mutation<permissionRes, permissionRequest>({
      query: (data) => ({
        url: "/permissions",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Permission"],
    }),
  }),
});

export const {
  useGetPermissionsQuery,
  useCreatePermissionMutation,
} = permissionsApiSlice;
