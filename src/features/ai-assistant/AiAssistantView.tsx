'use client';

import {
  Check,
  CheckCircle2,
  Leaf,
  LoaderCircle,
  Menu,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { z } from 'zod';
import { AppShell } from '@/features/shared/AppShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ApiError } from '@/shared/api/api-error';
import { useCurrentProfile } from '@/features/profile/queries';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  Conversation as ConversationPanel,
  ConversationContent,
  ConversationScrollButton,
} from '@/components/ai-elements/conversation';
import {
  Message as ChatMessage,
  MessageContent,
} from '@/components/ai-elements/message';
import { MarkdownResponse } from '@/components/ai-elements/markdown-response';
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from '@/components/ai-elements/prompt-input';
import {
  useConversationMessages,
  useConversations,
  useCreateConversation,
  useDeleteConversation,
  useSendConversationMessage,
  useUpdateConversation,
} from './queries';
import type { Conversation, Message } from './types';

const messageSchema = z
  .string()
  .trim()
  .min(1, 'Write a message first.')
  .max(5000, 'Messages can be up to 5000 characters.');

function apiError(error: unknown) {
  return error instanceof ApiError
    ? error.message
    : 'Something went wrong. Please try again.';
}

function formatActivity(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
}

function ConversationList({
  conversations,
  selectedId,
  isLoading,
  error,
  onSelect,
  onNew,
  onDelete,
}: {
  conversations: Conversation[];
  selectedId?: string;
  isLoading: boolean;
  error?: string;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (conversation: Conversation) => void;
}) {
  const [search, setSearch] = useState('');
  const filtered = conversations.filter((conversation) =>
    conversation.title.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="flex h-full flex-col bg-[#F2F4EA]">
      <div className="border-b border-[#D4DAC8] p-4">
        <Button
          type="button"
          onClick={onNew}
          className="h-11 w-full rounded-full bg-[#132A1D] text-[#FDFDF8] hover:bg-[#1F3527]"
        >
          <Plus className="size-4" /> New conversation
        </Button>
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#68756B]" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
            placeholder="Search conversations"
            className="h-10 w-full rounded-full border border-[#D4DAC8] bg-[#FDFDF8] pl-9 pr-4 text-xs text-[#132A1D] outline-none placeholder:text-[#68756B]/65 focus:border-[#132A1D]"
          />
        </div>
      </div>
      <div className="flex-1 space-y-1 overflow-y-auto p-3">
        {isLoading && conversations.length === 0 ? (
          <p role="status" className="px-3 py-4 text-xs text-[#68756B]">
            Loading conversations…
          </p>
        ) : error && conversations.length === 0 ? (
          <p role="alert" className="px-3 py-4 text-xs text-[#B42318]">
            {error}
          </p>
        ) : filtered.length === 0 ? (
          <p className="px-3 py-4 text-xs leading-5 text-[#68756B]">
            {conversations.length
              ? 'No conversations match your search.'
              : 'No conversations yet. Start a new one to ask your first question.'}
          </p>
        ) : (
          <>
            {error && (
              <p role="status" className="px-3 py-2 text-xs text-[#8A5A16]">
                Couldn’t refresh conversations. Showing saved data.
              </p>
            )}
            {filtered.map((conversation) => (
              <div
                key={conversation._id}
                className={`group flex items-center gap-1 rounded-2xl ${selectedId === conversation._id ? 'bg-[#FDFDF8] text-[#132A1D] shadow-sm' : 'text-[#68756B] hover:bg-[#FDFDF8]/70 hover:text-[#132A1D]'}`}
              >
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => onSelect(conversation._id)}
                  className="h-auto min-w-0 flex-1 flex-col items-start gap-0 rounded-2xl p-3 text-left whitespace-normal hover:bg-transparent"
                >
                  <span className="flex w-full items-center justify-between gap-2">
                    <span className="block min-w-0 flex-1 truncate text-sm font-semibold">
                      {conversation.title}
                    </span>
                    {conversation.status === 'completed' && (
                      <CheckCircle2
                        className="size-3.5 shrink-0 text-[#68756B]"
                        aria-label="Finished"
                      />
                    )}
                  </span>
                  <span className="mt-1 block text-[11px] font-normal opacity-70">
                    {formatActivity(conversation.lastActivityAt)}
                  </span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Delete ${conversation.title}`}
                  onClick={() => onDelete(conversation)}
                  className="mr-1 size-8 shrink-0 rounded-full text-[#68756B] opacity-70 hover:bg-[#FDECEA] hover:text-[#B42318] sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

function ChatMessages({
  messages,
  loading,
  sending,
  pendingPrompt,
  error,
}: {
  messages: Message[];
  loading: boolean;
  sending: boolean;
  pendingPrompt: string | null;
  error: string;
}) {
  const orderedMessages = [...messages].sort((a, b) => {
    const dateDelta =
      new Date(a.createdAt ?? '').getTime() -
      new Date(b.createdAt ?? '').getTime();
    return dateDelta || a._id.localeCompare(b._id);
  });

  if (loading)
    return (
      <div className="p-6 text-center text-sm text-[#68756B]" role="status">
        Loading messages…
      </div>
    );
  if (orderedMessages.length === 0 && !pendingPrompt) {
    return (
      <div className="mx-auto flex h-full max-w-md flex-col items-center justify-center px-6 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-[#E7EBDA] text-[#132A1D]">
          <Leaf className="size-5" />
        </span>
        <h3 className="mt-4 font-semibold text-[#132A1D]">
          Ask your farming assistant
        </h3>
        <p className="mt-2 text-sm leading-6 text-[#68756B]">
          Get practical guidance about crops, soil, pests, and farm care.
        </p>
      </div>
    );
  }

  return (
    <ConversationContent className="mx-auto w-full max-w-3xl gap-6 px-4 py-6 sm:px-6">
      {orderedMessages.map((message) => (
        <div key={message._id}>
          <ChatMessage from={message.role}>
            <MessageContent
              className={
                message.role === 'user'
                  ? 'rounded-2xl rounded-br-md bg-[#132A1D] px-4 py-3 text-[#FDFDF8]'
                  : 'bg-transparent px-0 py-1 text-[#1F3527]'
              }
            >
              {message.role === 'assistant' ? (
                <MarkdownResponse content={message.content} />
              ) : (
                <p className="whitespace-pre-wrap text-sm leading-relaxed">
                  {message.content}
                </p>
              )}
            </MessageContent>
            {message.status === 'failed' && (
              <p className="text-xs text-[#B42318]">
                The assistant couldn’t answer this message. You can send a
                follow-up question.
              </p>
            )}
          </ChatMessage>
        </div>
      ))}
      {pendingPrompt && (
        <div className="flex items-start gap-3">
          <ChatMessage from="user">
            <MessageContent className="rounded-2xl rounded-br-md bg-[#132A1D] px-4 py-3 text-[#FDFDF8]">
              <p className="whitespace-pre-wrap text-sm leading-relaxed">
                {pendingPrompt}
              </p>
            </MessageContent>
          </ChatMessage>
        </div>
      )}
      {sending && (
        <div
          className="flex items-center gap-2 pl-11 text-xs text-[#68756B]"
          role="status"
        >
          <LoaderCircle className="size-4 animate-spin" /> Preparing a response…
        </div>
      )}
      {error && (
        <p
          role="alert"
          className="ml-11 rounded-xl bg-[#FDECEA] px-4 py-3 text-sm text-[#B42318]"
        >
          {error}
        </p>
      )}
    </ConversationContent>
  );
}

export function AiAssistantView() {
  const profileQuery = useCurrentProfile();
  const conversationsQuery = useConversations();
  const createConversation = useCreateConversation();
  const deleteConversation = useDeleteConversation();
  const updateConversation = useUpdateConversation();
  const sendMessage = useSendConversationMessage();
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(null);
  const [isNewDraft, setIsNewDraft] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [input, setInput] = useState('');
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [messageError, setMessageError] = useState('');
  const [conversationActionError, setConversationActionError] = useState('');
  const [renaming, setRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState('');
  const [conversationToDelete, setConversationToDelete] =
    useState<Conversation | null>(null);
  const [deleteError, setDeleteError] = useState('');

  const conversations = useMemo(
    () =>
      [...(conversationsQuery.data ?? [])].sort(
        (a, b) =>
          new Date(b.lastActivityAt).getTime() -
          new Date(a.lastActivityAt).getTime()
      ),
    [conversationsQuery.data]
  );
  const selectedConversation = isNewDraft
    ? undefined
    : (conversations.find(
        (conversation) => conversation._id === selectedConversationId
      ) ?? conversations[0]);
  const messagesQuery = useConversationMessages(
    selectedConversation?._id ?? ''
  );
  const messages = messagesQuery.data ?? [];
  const isSending = sendMessage.isPending || createConversation.isPending;

  function selectConversation(id: string) {
    setSelectedConversationId(id);
    setIsNewDraft(false);
    setInput('');
    setMessageError('');
    setConversationActionError('');
    setPendingPrompt(null);
    setRenaming(false);
    setMobileOpen(false);
  }

  function startNewConversation() {
    setSelectedConversationId(null);
    setIsNewDraft(true);
    setInput('');
    setMessageError('');
    setConversationActionError('');
    setPendingPrompt(null);
    setRenaming(false);
    setMobileOpen(false);
  }

  async function submitMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = messageSchema.safeParse(input);
    if (!parsed.success || isSending) return;

    const content = parsed.data;
    setMessageError('');
    createConversation.reset();
    sendMessage.reset();
    setInput('');
    setPendingPrompt(content);
    let alreadyCreated = Boolean(selectedConversation);

    try {
      let conversation = selectedConversation;
      if (!conversation) {
        const title =
          content.length > 64 ? `${content.slice(0, 61)}…` : content;
        conversation = await createConversation.mutateAsync({
          title,
          profileId: profileQuery.data?._id,
        });
        alreadyCreated = true;
        setSelectedConversationId(conversation._id);
        setIsNewDraft(false);
      }
      await sendMessage.mutateAsync({ id: conversation._id, content });
      setPendingPrompt(null);
    } catch (error) {
      setPendingPrompt(null);
      if (alreadyCreated) {
        setMessageError(errorMessageForSend(error));
      } else {
        setInput(content);
        setMessageError(apiError(error));
      }
    }
  }

  async function renameSelectedConversation(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    if (!selectedConversation || !renameValue.trim()) return;
    try {
      setConversationActionError('');
      await updateConversation.mutateAsync({
        id: selectedConversation._id,
        input: { title: renameValue.trim() },
      });
      setRenaming(false);
    } catch (error) {
      setConversationActionError(apiError(error));
      return;
    }
  }

  async function finishConversation() {
    if (!selectedConversation) return;
    try {
      setConversationActionError('');
      await updateConversation.mutateAsync({
        id: selectedConversation._id,
        input: { status: 'completed' },
      });
    } catch (error) {
      setConversationActionError(apiError(error));
      return;
    }
  }

  async function confirmDeleteConversation() {
    if (!conversationToDelete || deleteConversation.isPending) return;
    const id = conversationToDelete._id;
    setDeleteError('');
    try {
      await deleteConversation.mutateAsync(id);
      if (selectedConversation?._id === id) {
        const nextConversation = conversations.find(
          (conversation) => conversation._id !== id
        );
        setSelectedConversationId(nextConversation?._id ?? null);
        setIsNewDraft(!nextConversation);
        setInput('');
        setPendingPrompt(null);
        setMessageError('');
        setRenaming(false);
      }
      setMobileOpen(false);
      setConversationToDelete(null);
    } catch (error) {
      setDeleteError(apiError(error));
    }
  }

  const conversationList = (
    <ConversationList
      conversations={conversations}
      selectedId={selectedConversation?._id}
      isLoading={conversationsQuery.isPending}
      error={
        conversationsQuery.isError
          ? apiError(conversationsQuery.error)
          : undefined
      }
      onSelect={selectConversation}
      onNew={startNewConversation}
      onDelete={(conversation) => {
        setDeleteError('');
        setConversationToDelete(conversation);
      }}
    />
  );

  return (
    <AppShell title="AI Assistant">
      <>
        <div className="mx-auto flex h-[calc(100svh-7.5rem)] min-h-[600px] max-w-[1440px] overflow-hidden rounded-[1.5rem] border border-[#D4DAC8] bg-[#FDFDF8] shadow-sm">
          <aside className="hidden w-[290px] shrink-0 border-r border-[#D4DAC8] md:block">
            {conversationList}
          </aside>
          <section className="flex min-w-0 flex-1 flex-col">
            <div className="flex min-h-17 items-center justify-between gap-3 border-b border-[#D4DAC8] px-4 py-2 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                  <SheetTrigger
                    render={
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Open conversations"
                        className="size-9 rounded-full text-[#132A1D] hover:bg-[#E7EBDA] md:hidden"
                      >
                        <Menu className="size-4" />
                      </Button>
                    }
                  />
                  <SheetContent
                    side="left"
                    className="w-[88vw] max-w-[310px] border-r-0 bg-[#F2F4EA] p-0 [&>button]:text-[#132A1D]"
                  >
                    <SheetHeader className="sr-only">
                      <SheetTitle>Conversations</SheetTitle>
                    </SheetHeader>
                    {conversationList}
                  </SheetContent>
                </Sheet>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#132A1D] text-[#FDFDF8]">
                  <Leaf className="size-5" />
                </span>
                <div className="min-w-0">
                  {renaming && selectedConversation ? (
                    <form
                      onSubmit={renameSelectedConversation}
                      className="flex items-center gap-1"
                    >
                      <Input
                        value={renameValue}
                        onChange={(event) =>
                          setRenameValue(event.currentTarget.value)
                        }
                        maxLength={200}
                        autoFocus
                        aria-label="Conversation title"
                        className="h-9 min-w-0 rounded-xl border border-[#D4DAC8] bg-[#FDFDF8] px-3 text-sm font-semibold text-[#132A1D] outline-none focus:border-[#132A1D]"
                      />
                      <Button
                        type="submit"
                        variant="ghost"
                        size="icon"
                        aria-label="Save title"
                        disabled={
                          updateConversation.isPending || !renameValue.trim()
                        }
                        className="size-8 rounded-full"
                      >
                        <Check className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Cancel rename"
                        onClick={() => setRenaming(false)}
                        className="size-8 rounded-full"
                      >
                        <X className="size-4" />
                      </Button>
                    </form>
                  ) : (
                    <h2 className="truncate font-semibold text-[#132A1D]">
                      {selectedConversation?.title ?? 'New conversation'}
                    </h2>
                  )}
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#68756B]">
                    <span
                      className={`size-1.5 rounded-full ${selectedConversation?.status === 'completed' ? 'bg-[#68756B]' : 'bg-[#4F8A5B]'}`}
                    />
                    {selectedConversation?.status === 'completed'
                      ? 'Conversation finished'
                      : 'AgriSmart assistant'}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {selectedConversation && (
                  <>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Rename conversation"
                      onClick={() => {
                        setRenameValue(selectedConversation.title);
                        setRenaming(true);
                      }}
                      className="size-9 rounded-full text-[#68756B] hover:bg-[#E7EBDA] hover:text-[#132A1D]"
                    >
                      <Pencil className="size-4" />
                    </Button>
                    {selectedConversation.status === 'active' && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Finish conversation"
                        disabled={updateConversation.isPending}
                        onClick={() => void finishConversation()}
                        className="size-9 rounded-full text-[#68756B] hover:bg-[#E7EBDA] hover:text-[#132A1D]"
                      >
                        <CheckCircle2 className="size-4" />
                      </Button>
                    )}
                  </>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Conversation details"
                  className="hidden size-9 rounded-full text-[#68756B] hover:bg-[#E7EBDA] hover:text-[#132A1D] sm:inline-flex"
                >
                  <MessageCircle className="size-4" />
                </Button>
              </div>
            </div>

            <ConversationPanel className="bg-[#FDFDF8]">
              {conversationActionError && (
                <p
                  role="alert"
                  className="mx-auto mt-3 max-w-3xl px-4 text-sm text-[#B42318] sm:px-6"
                >
                  {conversationActionError}
                </p>
              )}
              {!selectedConversation ? (
                <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                  <span className="flex size-14 items-center justify-center rounded-full bg-[#E7EBDA] text-[#132A1D]">
                    <Leaf className="size-6" />
                  </span>
                  <h3 className="mt-5 text-xl font-semibold text-[#132A1D]">
                    Start a new conversation
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-6 text-[#68756B]">
                    Ask about crops, soil, pests, or other farming questions.
                    Your conversation will be saved when you send the first
                    message.
                  </p>
                  {isSending && (
                    <p
                      role="status"
                      className="mt-4 flex items-center gap-2 text-sm text-[#68756B]"
                    >
                      <LoaderCircle className="size-4 animate-spin" /> Starting
                      conversation…
                    </p>
                  )}
                  {messageError && (
                    <p
                      role="alert"
                      className="mt-4 rounded-xl bg-[#FDECEA] px-4 py-3 text-sm text-[#B42318]"
                    >
                      {messageError}
                    </p>
                  )}
                </div>
              ) : messagesQuery.isError && !messagesQuery.data ? (
                <div className="m-auto flex flex-col items-center gap-3 p-6 text-center">
                  <p role="alert" className="text-sm text-[#B42318]">
                    {apiError(messagesQuery.error)}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-full"
                    onClick={() => void messagesQuery.refetch()}
                  >
                    Try again
                  </Button>
                </div>
              ) : (
                <ChatMessages
                  messages={messages}
                  loading={messagesQuery.isPending}
                  sending={isSending}
                  pendingPrompt={pendingPrompt}
                  error={
                    messageError ||
                    (messagesQuery.isError ? apiError(messagesQuery.error) : '')
                  }
                />
              )}
              <ConversationScrollButton className="border-[#D4DAC8] bg-[#FDFDF8] text-[#132A1D] hover:bg-[#E7EBDA]" />
            </ConversationPanel>

            <div className="border-t border-[#D4DAC8] bg-[#FDFDF8] p-3 sm:p-4">
              <PromptInput
                onSubmit={submitMessage}
                className="mx-auto max-w-3xl rounded-[1.25rem] border-[#D4DAC8] bg-[#F2F4EA] shadow-none focus-within:border-[#132A1D] focus-within:ring-4 focus-within:ring-[#132A1D]/10"
              >
                <PromptInputTextarea
                  value={input}
                  onChange={(event) => {
                    setInput(event.currentTarget.value);
                    setMessageError('');
                  }}
                  maxLength={5000}
                  disabled={
                    isSending || selectedConversation?.status === 'completed'
                  }
                  placeholder={
                    selectedConversation?.status === 'completed'
                      ? 'This conversation is finished. Start a new one to continue.'
                      : 'Ask about crops, soil, pests, or weather…'
                  }
                  className="min-h-14 text-sm text-[#132A1D] placeholder:text-[#68756B]/70"
                />
                <PromptInputFooter className="justify-between px-2 pb-2">
                  <span className="text-[10px] text-[#68756B]">
                    {input.length}/5000
                  </span>
                  <PromptInputSubmit
                    status={isSending ? 'submitted' : 'ready'}
                    disabled={
                      !input.trim() ||
                      input.trim().length > 5000 ||
                      selectedConversation?.status === 'completed'
                    }
                    className="size-9 rounded-full bg-[#132A1D] text-[#FDFDF8] hover:bg-[#1F3527]"
                  />
                </PromptInputFooter>
              </PromptInput>
              <p className="mt-2 text-center text-[10px] text-[#68756B]">
                AI guidance can be incomplete. Check important farming decisions
                with a trusted local source.
              </p>
            </div>
          </section>
        </div>
        <Dialog
          open={conversationToDelete !== null}
          onOpenChange={(open) => {
            if (!open && !deleteConversation.isPending) {
              setConversationToDelete(null);
              setDeleteError('');
            }
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete conversation?</DialogTitle>
              <DialogDescription>
                “{conversationToDelete?.title}” and all of its messages will be
                permanently deleted.
              </DialogDescription>
            </DialogHeader>
            {deleteError && (
              <p role="alert" className="text-sm text-[#B42318]">
                {deleteError}
              </p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={deleteConversation.isPending}
                onClick={() => setConversationToDelete(null)}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={deleteConversation.isPending}
                onClick={() => void confirmDeleteConversation()}
                className="rounded-full bg-[#B42318] text-white hover:bg-[#912018]"
              >
                {deleteConversation.isPending
                  ? 'Deleting…'
                  : 'Delete conversation'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    </AppShell>
  );
}

function errorMessageForSend(error: unknown) {
  return error instanceof ApiError
    ? `${error.message} Your message may have been saved; check the conversation before retrying.`
    : 'Unable to send your message. Check the conversation history before retrying.';
}
