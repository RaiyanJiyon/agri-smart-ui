import { apiRequest } from '@/shared/api/api-client';
import type { Conversation, Message, SendMessageResult } from './types';

export function getConversations(): Promise<Conversation[]> {
  return apiRequest<Conversation[]>('/ai-assistant', { authenticated: true });
}

export function createConversation(input: {
  title: string;
  profileId?: string;
}): Promise<Conversation> {
  return apiRequest<Conversation>('/ai-assistant', {
    method: 'POST',
    authenticated: true,
    body: JSON.stringify(input),
  });
}

export function updateConversation(
  id: string,
  input: { title?: string; status?: Conversation['status'] }
): Promise<Conversation> {
  return apiRequest<Conversation>(`/ai-assistant/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    authenticated: true,
    body: JSON.stringify(input),
  });
}

export function deleteConversation(id: string): Promise<null> {
  return apiRequest<null>(`/ai-assistant/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    authenticated: true,
  });
}

export function getConversationMessages(id: string): Promise<Message[]> {
  return apiRequest<Message[]>(
    `/ai-assistant/${encodeURIComponent(id)}/messages`,
    { authenticated: true }
  );
}

export function sendConversationMessage(
  id: string,
  content: string
): Promise<SendMessageResult> {
  return apiRequest<SendMessageResult>(
    `/ai-assistant/${encodeURIComponent(id)}/messages`,
    {
      method: 'POST',
      authenticated: true,
      body: JSON.stringify({ content }),
    }
  );
}
