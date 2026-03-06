"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useDispatch } from "react-redux";
import { deleteCookie } from "cookies-next";
import { LogOut, Users, ShieldCheck, KeyRound, Sun, Moon } from "lucide-react";
import Link from "next/link";
import { clearCredentials } from "@/store/slices/authSlice";
import { useGetUserDetailsQuery, useLogoutMutation } from "@/services/api-service/authApi";
import { useTheme } from "@/providers/ThemeProvider";

const navItems = [
  { href: "/users", label: "Users", icon: <Users size={18} /> },
  { href: "/roles", label: "Roles", icon: <ShieldCheck size={18} /> },
  { href: "/permissions", label: "Permissions", icon: <KeyRound size={18} /> },
];

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch();
  const [showCard, setShowCard] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const { data } = useGetUserDetailsQuery();
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();
  const { theme, toggleTheme } = useTheme();

  const user = Array.isArray(data) ? data[0] : data;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        setShowCard(false);
      }
    };
    if (showCard) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showCard]);

  const handleLogout = async () => {
    try {
      await logout().unwrap();
    } finally {
      deleteCookie("token");
      deleteCookie("refreshToken");
      dispatch(clearCredentials());
      router.replace("/login");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-8 py-4 bg-card border-b border-border">
        <h1 className="text-xl font-bold text-foreground">Dashboard</h1>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full text-muted-foreground hover:bg-muted transition-colors"
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {user && (
            <div className="relative" ref={cardRef}>
              <button
                onClick={() => setShowCard((prev) => !prev)}
                className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-sm font-bold cursor-pointer hover:bg-blue-200 transition-colors"
              >
                {user.firstName?.[0]}{user.lastName?.[0]}
              </button>
              {showCard && (
                <div className="absolute right-0 top-12 w-72 bg-card rounded-2xl shadow-lg p-5 space-y-3 z-10 border border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-lg font-bold shrink-0">
                      {user.firstName?.[0]}{user.lastName?.[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{user.firstName} {user.lastName}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                  </div>
                  <div className="divide-y divide-border text-sm">
                    <div className="flex justify-between py-2">
                      <span className="text-muted-foreground">Provider</span>
                      <span className="text-foreground capitalize">{user.provider}</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-muted-foreground">Email Verified</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${user.isEmailVerified ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                        {user.isEmailVerified ? "Verified" : "Not Verified"}
                      </span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-muted-foreground">Status</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${user.isActive ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}>
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-muted-foreground">Joined</span>
                      <span className="text-foreground">{new Date(user.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex items-center gap-2 px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded-full transition-colors cursor-pointer disabled:opacity-50"
          >
            <LogOut size={16} />
            {isLoggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-56 bg-card border-r border-border p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                pathname === item.href
                  ? "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </aside>

        {/* Page content */}
        <main className="flex-1 flex flex-col p-8">{children}</main>
      </div>
    </div>
  );
}
