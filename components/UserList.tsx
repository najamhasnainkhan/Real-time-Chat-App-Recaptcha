"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { UserProfile } from "@/lib/types";
import { useAuthStore } from "@/lib/authStore";
import clsx from "clsx";

interface Props {
  selectedUserId: string | null;
  onSelectUser: (user: UserProfile) => void;
}

export function UserList({ selectedUserId, onSelectUser }: Props) {
  const { user } = useAuthStore();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUsers() {
      if (!user) return;
      setLoading(true);
      const q = query(
        collection(db, "users"),
        where("email", "!=", user.email ?? "")
      );
      const snap = await getDocs(q);
      const list: UserProfile[] = [];
      snap.forEach((docSnap) => {
        const data = docSnap.data() as any;
        list.push({
          id: docSnap.id,
          email: data.email,
          displayName: data.displayName ?? data.email,
        });
      });
      setUsers(list);
      setLoading(false);
    }
    loadUsers();
  }, [user]);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700">
        People
      </div>
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <p className="px-4 py-3 text-sm text-slate-500">Loading users...</p>
        ) : users.length === 0 ? (
          <p className="px-4 py-3 text-sm text-slate-500">
            No other users yet. Invite someone to register.
          </p>
        ) : (
          <ul className="space-y-0.5 px-2 py-2">
            {users.map((u) => (
              <li key={u.id}>
                <button
                  type="button"
                  onClick={() => onSelectUser(u)}
                  className={clsx(
                    "flex w-full items-center rounded-lg px-3 py-2 text-left text-sm transition",
                    selectedUserId === u.id
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-700 hover:bg-slate-100"
                  )}
                >
                  <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700">
                    {u.displayName?.[0]?.toUpperCase() ?? u.email[0]?.toUpperCase()}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">
                      {u.displayName || u.email}
                    </span>
                    <span className="text-xs text-slate-500">{u.email}</span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
