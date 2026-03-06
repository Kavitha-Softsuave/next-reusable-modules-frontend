import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "..";
import {
  roleResponse,
  roleRequest,
  roleRes,
  updateRoleRequest,
} from "@/interfaces/role.interface";

export const rolesApiSlice = createApi({
  reducerPath: "rolesApiSlice",
  tagTypes: ["Role"],
  baseQuery: baseQueryWithReauth,
  keepUnusedDataFor: 0,
  refetchOnMountOrArgChange: true,
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    createRole: builder.mutation<roleResponse, roleRequest>({
      query: (data) => ({
        url: "/roles",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Role"],
    }),
    getRoles: builder.query<roleRes[], void>({
      query: () => ({
        url: "/roles",
        method: "GET",
      }),
      providesTags: ["Role"],
    }),
    // getRoleById: builder.query<Role, string>({
    //   query: (id) => ({
    //     url: `/roles/${id}`,
    //     method: "GET",
    //   }),
    //   providesTags: ["Role"],
    // }),
    updateRole: builder.mutation<roleRes, { id: string } & updateRoleRequest>({
      query: ({ id, ...body }) => ({
        url: `/roles/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Role"],
    }),
    deleteRole: builder.mutation<void, string>({
      query: (id) => ({
        url: `/roles/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Role"],
    }),
    // assignPermission: builder.mutation<void, { roleId: string; permissionId: string }>({
    //   query: ({ roleId, permissionId }) => ({
    //     url: `/roles/${roleId}/permissions`,
    //     method: "POST",
    //     body: { permissionId },
    //   }),
    //   invalidatesTags: ["Role"],
    // }),
    // removePermission: builder.mutation<void, { roleId: string; permissionId: string }>({
    //   query: ({ roleId, permissionId }) => ({
    //     url: `/roles/${roleId}/permissions/${permissionId}`,
    //     method: "DELETE",
    //   }),
    //   invalidatesTags: ["Role"],
    // }),
  }),
});

export const {
  useCreateRoleMutation,
  useGetRolesQuery,
  // useGetRoleByIdQuery,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
  // useAssignPermissionMutation,
  // useRemovePermissionMutation,
} = rolesApiSlice;
