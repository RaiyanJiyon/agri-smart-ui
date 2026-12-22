import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/query-keys';
import {
  createConversation,
  deleteConversation,
  getConversationMessages,
  getConversations,
  sendConversationMessage,
  updateConversation,
} from './api';
import type { Conversation } from './types';

export function useConversations() {
  return useQuery({
    queryKey: queryKeys.conversations.list(),
    queryFn: getConversations,
  });
}

export function useConversationMessages(id: string) {
  return useQuery({
    queryKey: [...queryKeys.conversations.detail(id), 'messages'],
    queryFn: () => getConversationMessages(id),
    enabled: Boolean(id),
  });
}

export function useCreateConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { title: string; profileId?: string }) =>
      createConversation(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.conversations.all,
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });
}

export function useUpdateConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: { title?: string; status?: Conversation['status'] };
    }) => updateConversation(id, input),
    onSuccess: async (conversation) => {
      queryClient.setQueryData(
        queryKeys.conversations.detail(conversation._id),
        conversation
      );
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.conversations.all,
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });
}

export function useDeleteConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteConversation(id),
    onSuccess: async (_result, id) => {
      queryClient.setQueryData<Conversation[]>(
        queryKeys.conversations.list(),
        (current) => current?.filter((conversation) => conversation._id !== id)
      );
      queryClient.removeQueries({
        queryKey: queryKeys.conversations.detail(id),
      });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.all,
      });
    },
  });
}

export function useSendConversationMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, content }: { id: string; content: string }) =>
      sendConversationMessage(id, content),
    onSuccess: async (_result, input) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [...queryKeys.conversations.detail(input.id), 'messages'],
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.conversations.all,
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
    onError: async (_error, input) => {
      // The backend persists the user's message before AI generation. Reload the
      // history on failure so the UI shows that saved message and failed reply.
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [...queryKeys.conversations.detail(input.id), 'messages'],
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.conversations.all,
        }),
      ]);
    },
  });
}
