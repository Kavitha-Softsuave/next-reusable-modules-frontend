"use client";

import { useGetUserDetailsQuery } from "@/services/api-service/authApi";

export default function Dashboard() {
  const { data, isLoading, isError } = useGetUserDetailsQuery();
  const user = Array.isArray(data) ? data[0] : data;

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Users</h2>
      {isLoading && <p className="text-gray-500 text-sm">Loading...</p>}
      {isError && <p className="text-red-500 text-sm">Failed to load user details.</p>}
      {user && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 max-w-md">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-lg font-bold shrink-0">
              {user.firstName?.[0]}{user.lastName?.[0]}
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800">{user.firstName} {user.lastName}</p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
          </div>
          <div className="divide-y divide-gray-100 text-sm">
            <div className="flex justify-between py-2">
              <span className="text-gray-500">Provider</span>
              <span className="text-gray-800 capitalize">{user.provider}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-500">Email Verified</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${user.isEmailVerified ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                {user.isEmailVerified ? "Verified" : "Not Verified"}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-500">Status</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${user.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                {user.isActive ? "Active" : "Inactive"}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-500">Joined</span>
              <span className="text-gray-800">{new Date(user.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
