"use client";

import { useState } from "react";
import { AuthGuard } from "@/components/AuthGuard";
import { UserList } from "@/components/UserList";
import ChatWindow from "@/components/ChatWindow";
import type { UserProfile } from "@/lib/types";
import { useAuthStore } from "@/lib/authStore";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function ChatPage() {
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const { profile } = useAuthStore();

  const handleLogout = async () => {
    await signOut(auth);
    window.location.href = "/login";
  };

  return (
    <AuthGuard>
      <div className="flex h-screen flex-col md:flex-row">
        <aside className="flex w-full flex-shrink-0 flex-col border-b border-slate-200 bg-white md:h-full md:w-72 md:border-b-0 md:border-r">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <div>
              <h1 className="text-sm font-semibold text-slate-900">Chat</h1>
              <p className="text-xs text-slate-500">
                {profile?.displayName || profile?.email}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              Log out
            </button>
          </div>
          <div className="flex-1 overflow-hidden">
            <UserList
              selectedUserId={selectedUser?.id ?? null}
              onSelectUser={(u) => setSelectedUser(u)}
            />
          </div>
        </aside>
        <main className="flex-1 bg-slate-50">
          <ChatWindow otherUser={selectedUser} />
        </main>
      </div>
    </AuthGuard>
  );
}
