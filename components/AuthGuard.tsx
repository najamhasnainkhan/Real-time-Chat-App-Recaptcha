"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { initAuthListener, useAuthStore } from "@/lib/authStore";

export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user, loading, initialized } = useAuthStore();

  useEffect(() => {
    initAuthListener();
  }, []);

  useEffect(() => {
    if (!loading && initialized && !user) {
      router.replace("/login");
    }
  }, [user, loading, initialized, router]);

  if (!initialized) {
    return (
      <div className="flex h-screen items-center justify-center text-slate-600">
        Loading...
      </div>
    );
  }

  if (!user) return null;

  return <>{children}</>;
}
