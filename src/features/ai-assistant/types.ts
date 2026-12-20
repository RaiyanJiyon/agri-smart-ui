export type ConversationStatus = 'active' | 'completed';

export interface Conversation {
  _id: string;
  profileId?: string;
  title: string;
  status: ConversationStatus;
  lastActivityAt: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Message {
  _id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  status: 'completed' | 'failed';
  createdAt?: string;
  updatedAt?: string;
}

export interface SendMessageResult {
  userMessage: Message;
  assistantMessage: Message;
}
