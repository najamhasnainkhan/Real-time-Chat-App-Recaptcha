"use client";

import { create } from "zustand";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import type { UserProfile } from "@/lib/types";

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  initialized: boolean;
  setUserAndProfile: (user: User | null, profile: UserProfile | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  loading: true,
  initialized: false,
  setUserAndProfile: (user, profile) => set({ user, profile }),
}));

let subscribed = false;

export function initAuthListener() {
  if (subscribed) return;
  subscribed = true;

  const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      useAuthStore.setState({ user: null, profile: null, loading: false, initialized: true });
      return;
    }

    const profileRef = doc(db, "users", firebaseUser.uid);
    const snap = await getDoc(profileRef);

    if (!snap.exists()) {
      const newProfile: UserProfile = {
        id: firebaseUser.uid,
        email: firebaseUser.email ?? "",
        displayName: firebaseUser.displayName ?? firebaseUser.email ?? "",
        createdAt: Date.now(),
      };
      await setDoc(profileRef, { ...newProfile, createdAt: serverTimestamp() });
      useAuthStore.setState({ user: firebaseUser, profile: newProfile, loading: false, initialized: true });
      return;
    }

    const data = snap.data() as any;
    const profile: UserProfile = {
      id: firebaseUser.uid,
      email: data.email ?? firebaseUser.email ?? "",
      displayName: data.displayName ?? firebaseUser.displayName ?? firebaseUser.email ?? "",
      createdAt: data.createdAt?.toMillis?.() ?? Date.now(),
    };

    useAuthStore.setState({ user: firebaseUser, profile, loading: false, initialized: true });
  });

  // We intentionally do not expose unsubscribe; listener lives for app lifetime.
  return unsubscribe;
}
