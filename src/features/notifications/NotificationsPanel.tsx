'use client';

import {
  Bell,
  Check,
  CheckCheck,
  Leaf,
  ShieldCheck,
  Sprout,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ApiError } from '@/shared/api/api-error';
import {
  useDeleteNotification,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from './queries';
import type { Notification } from './types';

function errorMessage(error: unknown) {
  return error instanceof ApiError
    ? error.message
    : 'Something went wrong. Please try again.';
}

function notificationIcon(notification: Notification) {
  if (notification.type === 'account')
    return <ShieldCheck className="size-4" />;
  if (notification.type === 'crop_recommendation')
    return <Sprout className="size-4" />;
  return <Leaf className="size-4" />;
}

function formatDate(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : date.toISOString().slice(0, 16).replace('T', ' ');
}

const INITIAL_VISIBLE_COUNT = 5;
const NOTIFICATIONS_PER_STEP = 5;

export function NotificationsPanel() {
  const notificationsQuery = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const deleteNotification = useDeleteNotification();
  const [open, setOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const pages = notificationsQuery.data?.pages ?? [];
  const notifications = pages.flatMap((page) => page.notifications);
  const visibleNotifications = notifications.slice(0, visibleCount);
  const unreadCount = pages[0]?.unreadCount ?? 0;
  const canShowMoreLoaded = visibleCount < notifications.length;
  const mutationError =
    markRead.error ?? markAllRead.error ?? deleteNotification.error;

  async function loadMoreNotifications() {
    if (canShowMoreLoaded) {
      setVisibleCount((count) =>
        Math.min(count + NOTIFICATIONS_PER_STEP, notifications.length)
      );
      return;
    }

    if (!notificationsQuery.hasNextPage) return;
    const result = await notificationsQuery.fetchNextPage();
    if (!result.isError) {
      setVisibleCount((count) => count + NOTIFICATIONS_PER_STEP);
    }
  }

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (nextOpen) setVisibleCount(INITIAL_VISIBLE_COUNT);
        else setConfirmDeleteId(null);
      }}
    >
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={
              unreadCount
                ? `Notifications, ${unreadCount} unread`
                : 'Notifications'
            }
            className="ui-focus relative size-10 rounded-full text-[#1F3527] hover:bg-[#E7EBDA] hover:text-[#132A1D]"
          >
            <Bell className="size-5" />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex min-h-4 min-w-4 items-center justify-center rounded-full border-2 border-[#FDFDF8] bg-[#B42318] px-0.5 text-[9px] font-bold text-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </Button>
        }
      />
      <PopoverContent
        align="end"
        side="bottom"
        sideOffset={10}
        className="flex max-h-[min(75vh,34rem)] w-[min(92vw,26rem)] flex-col overflow-hidden rounded-2xl border border-[#D4DAC8] bg-[#FDFDF8] p-0 text-[#132A1D] shadow-xl"
      >
        <div className="border-b border-[#D4DAC8] px-4 py-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">Notifications</h2>
              <p className="mt-1 text-xs text-[#68756B]">
                {unreadCount ? `${unreadCount} unread` : 'You’re all caught up'}
              </p>
            </div>
            {unreadCount > 0 && (
              <Button
                type="button"
                variant="ghost"
                disabled={markAllRead.isPending}
                onClick={() => markAllRead.mutate()}
                className="h-9 rounded-full px-3 text-xs font-semibold text-[#1F3527] hover:bg-[#E7EBDA]"
              >
                <CheckCheck className="size-4" /> Mark all read
              </Button>
            )}
          </div>
        </div>

        {mutationError && (
          <p
            role="alert"
            className="mx-3 mt-3 rounded-xl bg-[#FDECEA] px-3 py-2 text-xs text-[#B42318]"
          >
            {errorMessage(mutationError)}
          </p>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {notificationsQuery.isError && notificationsQuery.data && (
            <p
              role="status"
              className="mb-3 rounded-xl bg-[#F8F2E5] px-3 py-2 text-sm text-[#76521A]"
            >
              Couldn’t refresh notifications. Showing saved items.
            </p>
          )}
          {notificationsQuery.isPending ? (
            <div
              className="space-y-3"
              role="status"
              aria-label="Loading notifications"
            >
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-24 animate-pulse rounded-2xl bg-[#F2F4EA]"
                />
              ))}
            </div>
          ) : notificationsQuery.isError && !notificationsQuery.data ? (
            <div className="py-8 text-center">
              <p role="alert" className="text-sm text-[#B42318]">
                {errorMessage(notificationsQuery.error)}
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-4 rounded-full"
                onClick={() => void notificationsQuery.refetch()}
              >
                Try again
              </Button>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-[#E7EBDA] text-[#132A1D]">
                <Bell className="size-5" />
              </span>
              <h3 className="mt-4 font-semibold">No notifications yet</h3>
              <p className="mt-2 max-w-xs text-sm leading-6 text-[#68756B]">
                Updates about your account and AI reports will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {visibleNotifications.map((notification) => (
                <article
                  key={notification._id}
                  className={`rounded-xl border p-3 ${notification.status === 'unread' ? 'border-[#C6D8C1] bg-[#F2F7F0]' : 'border-[#D4DAC8] bg-[#FDFDF8]'}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-[#E7EBDA] text-[#1F3527]">
                      {notificationIcon(notification)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#132A1D]">
                          {notification.title}
                        </h3>
                        {notification.status === 'unread' && (
                          <span
                            className="mt-1 size-2 shrink-0 rounded-full bg-[#21633A]"
                            aria-label="Unread"
                          />
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-5 text-[#68756B]">
                        {notification.message}
                      </p>
                      <p className="mt-2 text-[11px] text-[#68756B]">
                        {formatDate(notification.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex justify-end gap-2 border-t border-[#D4DAC8]/70 pt-2">
                    {notification.status === 'unread' && (
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={markRead.isPending}
                        onClick={() => markRead.mutate(notification._id)}
                        className="h-8 rounded-full px-3 text-xs text-[#1F3527]"
                      >
                        <Check className="size-3.5" /> Mark read
                      </Button>
                    )}
                    {confirmDeleteId === notification._id ? (
                      <>
                        <span className="self-center text-xs text-[#B42318]">
                          Delete?
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          className="h-8 rounded-full px-2 text-xs"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          disabled={deleteNotification.isPending}
                          className="h-8 rounded-full px-3 text-xs"
                          onClick={() =>
                            deleteNotification.mutate(notification._id, {
                              onSuccess: () => setConfirmDeleteId(null),
                            })
                          }
                        >
                          {deleteNotification.isPending
                            ? 'Deleting…'
                            : 'Confirm'}
                        </Button>
                      </>
                    ) : (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete notification: ${notification.title}`}
                        className="size-8 rounded-full text-[#68756B] hover:bg-[#FDECEA] hover:text-[#B42318]"
                        onClick={() => {
                          deleteNotification.reset();
                          setConfirmDeleteId(notification._id);
                        }}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    )}
                  </div>
                </article>
              ))}
              {(canShowMoreLoaded || notificationsQuery.hasNextPage) && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={notificationsQuery.isFetchingNextPage}
                  onClick={() => void loadMoreNotifications()}
                  className="w-full rounded-full border-[#D4DAC8] text-[#1F3527]"
                >
                  {notificationsQuery.isFetchingNextPage
                    ? 'Loading…'
                    : 'Load more notifications'}
                </Button>
              )}
              {notificationsQuery.isFetchNextPageError && (
                <p role="alert" className="text-center text-xs text-[#B42318]">
                  Couldn’t load more notifications. Try again.
                </p>
              )}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
