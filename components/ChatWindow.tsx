"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useAuthStore } from "@/lib/authStore";
import type { UserProfile } from "@/lib/types";
import {
  addDoc,
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

interface MessageItem {
  id: string;
  fromUserId: string;
  text: string;
  createdAt: number;
}

interface Props {
  otherUser: UserProfile | null;
}

function getConversationId(a: string, b: string) {
  return [a, b].sort().join("_");
}

export async function ensureConversation(currentUserId: string, otherUserId: string) {
  const conversationId = getConversationId(currentUserId, otherUserId);
  const conversationRef = doc(db, "conversations", conversationId);
  await setDoc(
    conversationRef,
    {
      userIds: [currentUserId, otherUserId],
      createdAt: serverTimestamp(),
    },
    { merge: true }
  );
  return conversationId;
}

export default function ChatWindow({ otherUser }: Props) {
  const { user, profile } = useAuthStore();
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // Track if window is focused so we only send typing / read-receipts while active
  const windowFocusedRef = useRef<boolean>(true);

  useEffect(() => {
    function handleFocus() {
      windowFocusedRef.current = true;
    }
    function handleBlur() {
      windowFocusedRef.current = false;
    }

    window.addEventListener("focus", handleFocus);
    window.addEventListener("blur", handleBlur);
    return () => {
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("blur", handleBlur);
    };
  }, []);

  useEffect(() => {
    if (!user || !otherUser) {
      setMessages([]);
      setConversationId(null);
      return;
    }

    let unsubscribeMessages: (() => void) | undefined;

    async function setupConversation() {
      setLoading(true);
      const convId = await ensureConversation(user.uid, otherUser.id);
      setConversationId(convId);

      const q = query(
        collection(db, "messages"),
        where("conversationId", "==", convId),
        orderBy("createdAt", "asc")
      );

      unsubscribeMessages = onSnapshot(q, (snap) => {
        const list: MessageItem[] = [];
        snap.forEach((docSnap) => {
          const data = docSnap.data() as any;
          list.push({
            id: docSnap.id,
            fromUserId: data.fromUserId,
            text: data.text,
            createdAt: data.createdAt?.toMillis?.() ?? 0,
          });
        });
        setMessages(list);
        setLoading(false);
        setTimeout(() => {
          bottomRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 10);
      });
    }

    setupConversation();

    return () => {
      if (unsubscribeMessages) unsubscribeMessages();
    };
  }, [user, otherUser]);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !otherUser || !conversationId) return;
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    try {
      setSending(true);
      await addDoc(collection(db, "messages"), {
        conversationId,
        fromUserId: user.uid,
        toUserId: otherUser.id,
        text: trimmed,
        createdAt: serverTimestamp(),
        readBy: [user.uid], // sender has "read" their own message
      });
      setInput("");
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 10);
    } finally {
      setSending(false);
    }
  };

  if (!otherUser) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-slate-500">
        Select a user from the sidebar to start chatting.
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold text-slate-700">
            {otherUser.displayName?.[0]?.toUpperCase() ??
              otherUser.email[0]?.toUpperCase()}
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">
              {otherUser.displayName || otherUser.email}
            </div>
            <div className="text-xs text-slate-500">{otherUser.email}</div>
          </div>
        </div>
        {profile && (
          <div className="text-right text-xs text-slate-500">
            Signed in as {profile.displayName || profile.email}
          </div>
        )}
      </header>
      <div className="flex-1 overflow-y-auto bg-slate-50 px-4 py-3">
        {loading && (
          <p className="mb-2 text-xs text-slate-500">Loading messages...</p>
        )}
        <div className="space-y-2">
          {messages.map((m) => {
            const isMine = m.fromUserId === user?.uid;
            return (
              <div
                key={m.id}
                className={`flex ${isMine ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-xs rounded-2xl px-3 py-2 text-sm shadow-sm md:max-w-md ${
                    isMine
                      ? "bg-blue-600 text-white rounded-br-sm"
                      : "bg-white text-slate-900 rounded-bl-sm"
                  }`}
                >
                  <p>{m.text}</p>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>
      </div>
      <form
        onSubmit={handleSend}
        className="border-t border-slate-200 bg-white px-3 py-2"
      >
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={1}
            placeholder="Type a message..."
            className="max-h-32 flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
          />
          <button
            type="submit"
            className="inline-flex items-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
            disabled={!input.trim() || sending}
          >
            {sending ? "Sending..." : "Send"}
          </button>
        </div>
      </form>
    </div>
  );
}
