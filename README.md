# Next.js + Firebase Chat (Phase 2)

This is Phase 1 of a real-time chat web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Firebase (Auth + Firestore)**.

Phase 2 goal: **Real-time Messaging for 1:1 Chats** (built on Phase 1 auth + skeleton)

Features implemented:

- Email + password registration and login using Firebase Auth
- Basic user profile stored in Firestore (`users` collection) with email + optional display name
- Auth guard that redirects unauthenticated users to `/login`
- User list sidebar showing other registered users
- 1:1 direct messaging with:
  - Deterministic conversation IDs stored in `conversations` collection
  - Messages stored in Firestore `messages` collection
  - **Realtime delivery** using Firestore `onSnapshot` listeners
- Message history persistence (loaded and kept in sync while the conversation is open)
- Polished, responsive two-pane chat layout using Tailwind CSS

> **Note:** Typing indicators, read receipts, group chats, emoji, and file upload are planned for later phases and are not fully implemented yet in this phase.

## Getting started

1. Install dependencies:

```bash
npm install
```

2. Configure Firebase and Google reCAPTCHA:

- Create a Firebase project.
- Enable **Email/Password** auth in **Authentication Sign-in method**.
- Create a **Cloud Firestore** database in production or test mode.
- Set up Google reCAPTCHA v2 (checkbox) for your domain and obtain the Site Key and Secret Key.
- Copy your web app config into `.env.local` based on `.env.local.example`.
- Add the following environment variables to `.env.local`:

```
NEXT_PUBLIC_RECAPTCHA_SITE_KEY=your-site-key-here
RECAPTCHA_SECRET_KEY=your-secret-key-here
```

```bash
cp .env.local.example .env.local
# Then edit .env.local with your Firebase and reCAPTCHA values
```

3. Run the dev server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

## Firestore data model (Phase 2)

- `users/{userId}`
  - `email: string`
  - `displayName: string`
  - `createdAt: Timestamp`

- `conversations/{conversationId}`
  - `userIds: [userIdA, userIdB]` (sorted array of 2 IDs)
  - `createdAt: Timestamp`

- `messages/{messageId}`
  - `conversationId: string`
  - `fromUserId: string`
  - `toUserId: string`
  - `text: string`
  - `createdAt: Timestamp`
  - `readBy?: string[]` (IDs of users who have read the message; in 1:1 this will usually be the other participant plus the sender)

> Typing indicators + richer read-receipt tracking will be added with dedicated collections/fields in later phases when group chats are introduced.

## Notes

- This project now uses Firestore **realtime listeners (`onSnapshot`)** to keep message lists up-to-date while a conversation is open.
- The layout is mobile-friendly: sidebar stacks above the chat window on small screens and sits to the left on larger screens.


## Added Features

- Google reCAPTCHA v2 checkbox integration on login and registration forms.
- Server-side verification of reCAPTCHA token using Next.js app router API route.
- reCAPTCHA must be completed successfully before Firebase authentication is processed.
- Environment variables:
  - `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`: Google reCAPTCHA site key.
  - `RECAPTCHA_SECRET_KEY`: Google reCAPTCHA secret key.
