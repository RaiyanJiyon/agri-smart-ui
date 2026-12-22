'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ArrowDownIcon } from 'lucide-react';

export type ConversationProps = React.ComponentProps<'div'>;

export const Conversation = React.forwardRef<HTMLDivElement, ConversationProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        role="log"
        className={cn('relative flex-1 overflow-y-auto', className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);
Conversation.displayName = 'Conversation';

export type ConversationContentProps = React.ComponentProps<'div'>;

export const ConversationContent = React.forwardRef<
  HTMLDivElement,
  ConversationContentProps
>(({ className, children, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn('flex flex-col gap-6 p-4', className)}
      {...props}
    >
      {children}
    </div>
  );
});
ConversationContent.displayName = 'ConversationContent';

export type ConversationScrollButtonProps = React.ComponentProps<typeof Button>;

export const ConversationScrollButton = ({
  className,
  onClick,
  ...props
}: ConversationScrollButtonProps) => {
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    const scrollContainer = buttonRef.current?.closest('[role="log"]');
    if (!scrollContainer) return;

    const updateVisibility = () => {
      const remainingScroll =
        scrollContainer.scrollHeight -
        scrollContainer.scrollTop -
        scrollContainer.clientHeight;
      setIsVisible(
        scrollContainer.scrollHeight > scrollContainer.clientHeight &&
          remainingScroll > 24
      );
    };

    updateVisibility();
    scrollContainer.addEventListener('scroll', updateVisibility, {
      passive: true,
    });
    const resizeObserver = new ResizeObserver(updateVisibility);
    resizeObserver.observe(scrollContainer);
    if (scrollContainer.firstElementChild) {
      resizeObserver.observe(scrollContainer.firstElementChild);
    }
    const mutationObserver = new MutationObserver(updateVisibility);
    mutationObserver.observe(scrollContainer, {
      childList: true,
      characterData: true,
      subtree: true,
    });

    return () => {
      scrollContainer.removeEventListener('scroll', updateVisibility);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, []);

  if (!isVisible) return null;

  return (
    <Button
      ref={buttonRef}
      variant="outline"
      size="icon-sm"
      className={cn(
        'absolute bottom-4 right-4 z-10 size-8 rounded-full shadow-md',
        className
      )}
      onClick={(e) => {
        const scrollContainer = e.currentTarget.closest('[role="log"]');
        if (scrollContainer) {
          scrollContainer.scrollTo({
            top: scrollContainer.scrollHeight,
            behavior: 'smooth',
          });
        }
        onClick?.(e);
      }}
      aria-label="Scroll to bottom"
      {...props}
    >
      <ArrowDownIcon className="size-4" />
    </Button>
  );
};
ConversationScrollButton.displayName = 'ConversationScrollButton';
