export type UserProfile = {
  id: string;
  email: string;
  displayName?: string;
  createdAt?: number;
};

export type DirectMessage = {
  id: string;
  conversationId: string;
  fromUserId: string;
  toUserId: string;
  text: string;
  createdAt: number;
  // IDs of users who have read this message (for 1:1 this will be the other participant)
  readBy?: string[];
};

export type TypingStatus = {
  id: string;
  conversationId: string;
  userId: string;
  isTyping: boolean;
  updatedAt: number;
};

export type Conversation = {
  id: string;
  userIds: [string, string];
  createdAt: number;
};
