'use client';

import {
  Bot,
  Circle,
  Activity,
  BarChart3,
  LayoutDashboard,
  LogOut,
  Map,
  Microscope,
  Settings,
  Sprout,
  Users,
  UserRound,
} from 'lucide-react';
import * as React from 'react';
import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth/store';
import { useCurrentProfile } from '@/features/profile/queries';
import { logout } from '@/features/auth/api';
import { NotificationsPanel } from '@/features/notifications/NotificationsPanel';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup, // <-- Added this import
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';

const mainItems = [
  { title: 'Dashboard', to: '/dashboard' as const, icon: LayoutDashboard },
  {
    title: 'Crop Recommendation',
    to: '/crop-recommendation' as const,
    icon: Sprout,
  },
  {
    title: 'Disease Detection',
    to: '/disease-detection' as const,
    icon: Microscope,
  },
  { title: 'AI Assistant', to: '/ai-assistant' as const, icon: Bot },
];

const adminItems = [
  { title: 'Overview', to: '/admin' as const, icon: LayoutDashboard },
  { title: 'Users', to: '/admin/users' as const, icon: Users },
  { title: 'Audit activity', to: '/admin/activity' as const, icon: Activity },
  { title: 'AI usage', to: '/admin/ai-usage' as const, icon: BarChart3 },
];

function Brand() {
  const { state, isMobile } = useSidebar();
  const isAdmin = useAuthStore((store) => store.identity?.role === 'admin');
  return (
    <Link
      href="/"
      aria-label="AgriSmart home"
      className={`ui-dim ui-focus flex h-full items-center gap-2 overflow-hidden rounded-control text-agri-surface ${state === 'collapsed' && !isMobile ? 'justify-center px-0' : 'px-3'}`}
    >
      <span className="flex size-9 shrink-0 items-center justify-center">
        <Image
          src="/assets/agrismart_logo.png"
          alt=""
          width={36}
          height={36}
          className="size-9 shrink-0 rounded-full object-cover"
        />
      </span>
      {(state === 'expanded' || isMobile) && (
        <>
          <span className="text-xl font-semibold tracking-[-0.02em]">
            AgriSmart
          </span>
          {isAdmin && (
            <span className="ml-auto rounded-pill border border-agri-surface/20 bg-agri-surface/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-agri-surface/80">
              Admin
            </span>
          )}
        </>
      )}
    </Link>
  );
}

function AppSidebar() {
  const pathname = usePathname();
  const { state, isMobile, setOpenMobile } = useSidebar();
  const identity = useAuthStore((store) => store.identity);
  const isAdmin = identity?.role === 'admin';
  const navigationItems = isAdmin ? adminItems : mainItems;
  const profileQuery = useCurrentProfile();
  const profile = profileQuery.data;
  const profileName = [profile?.firstName, profile?.lastName]
    .filter((name) => name?.trim())
    .map((name) => name?.trim())
    .join(' ');
  const accountName =
    profileName ||
    identity?.name?.trim() ||
    identity?.email?.split('@')[0] ||
    'Account';

  return (
    <Sidebar
      collapsible="icon"
      style={
        {
          '--sidebar': 'var(--agri-forest)',
          '--sidebar-foreground': 'var(--agri-surface)',
          '--sidebar-primary': 'var(--agri-surface)',
          '--sidebar-primary-foreground': 'var(--agri-forest)',
          '--sidebar-accent': 'rgb(253 253 248 / 0.1)',
          '--sidebar-accent-foreground': 'var(--agri-surface)',
          '--sidebar-border': 'rgb(253 253 248 / 0.12)',
        } as React.CSSProperties
      }
      className="border-r-0 bg-agri-forest text-agri-surface [&_[data-sidebar=sidebar]]:!bg-agri-forest [&_[data-sidebar=sidebar]]:!text-agri-surface"
    >
      <SidebarHeader className="h-16 justify-center p-0 px-3">
        <Brand />
      </SidebarHeader>
      <SidebarContent
        role="navigation"
        aria-label="Primary navigation"
        className="px-3 py-5"
      >
        <SidebarGroup className="p-0">
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {navigationItems.map((item) => {
                const active = pathname === item.to;
                return (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton
                      render={<Link href={item.to} />}
                      onClick={() => {
                        if (isMobile) setOpenMobile(false);
                        if (item.to === '/ai-assistant') {
                          window.dispatchEvent(
                            new Event('ai-assistant:new-conversation')
                          );
                        }
                      }}
                      isActive={active}
                      tooltip={item.title}
                      className={`ui-dim ui-focus h-11 rounded-control px-3 text-sm ${active ? 'bg-agri-field font-semibold text-agri-forest hover:bg-agri-field hover:text-agri-forest' : 'text-agri-surface/78 hover:bg-agri-surface/10 hover:text-agri-surface'}`}
                    >
                      <item.icon className="size-5" />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup className="mt-6 p-0">
          <p className="mb-2 px-3 text-xs font-medium text-agri-surface/55 group-data-[collapsible=icon]:hidden">
            Workspace
          </p>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              <SidebarMenuItem>
                <SidebarMenuButton
                  render={<Link href="/profile" />}
                  onClick={() => isMobile && setOpenMobile(false)}
                  isActive={pathname === '/profile'}
                  tooltip="Profile"
                  className={`ui-dim ui-focus h-11 rounded-control px-3 text-sm ${pathname === '/profile' ? 'bg-agri-field font-semibold text-agri-forest hover:bg-agri-field hover:text-agri-forest' : 'text-agri-surface/78 hover:bg-agri-surface/10 hover:text-agri-surface'}`}
                >
                  <UserRound className="size-5" />
                  <span>Profile</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  render={<Link href="/farms" />}
                  onClick={() => isMobile && setOpenMobile(false)}
                  isActive={pathname === '/farms'}
                  tooltip="Farms"
                  className={`ui-dim ui-focus h-11 rounded-control px-3 text-sm ${pathname === '/farms' ? 'bg-agri-field font-semibold text-agri-forest hover:bg-agri-field hover:text-agri-forest' : 'text-agri-surface/78 hover:bg-agri-surface/10 hover:text-agri-surface'}`}
                >
                  <Map className="size-5" />
                  <span>Farms</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="mt-auto p-3">
        <Link
          href="/profile"
          aria-label={`Open profile for ${accountName}`}
          className={`ui-focus flex min-w-0 items-center gap-3 rounded-control border border-agri-surface/15 bg-agri-surface/5 transition-colors hover:bg-agri-surface/10 ${state === 'collapsed' && !isMobile ? 'justify-center border-0 p-0' : 'p-2.5'}`}
        >
          <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-agri-field text-sm font-semibold text-agri-forest">
            {profile?.avatar ? (
              <Image
                src={profile.avatar}
                alt=""
                fill
                sizes="40px"
                unoptimized
                className="object-cover"
              />
            ) : (
              accountName.slice(0, 1).toUpperCase()
            )}
          </span>
          {(state === 'expanded' || isMobile) && (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-agri-surface">
                  {accountName}
                </span>
                <span className="block truncate text-xs text-agri-surface/65">
                  {identity?.email ?? 'View your profile'}
                </span>
              </span>
              <Circle
                className="size-4 shrink-0 text-agri-surface/55"
                aria-hidden="true"
              />
            </>
          )}
        </Link>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function TopBar({ title }: { title?: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const identity = useAuthStore((state) => state.identity);
  const profileQuery = useCurrentProfile();
  async function handleLogout() {
    try {
      await logout();
    } finally {
      queryClient.clear();
      router.replace('/login');
      router.refresh();
    }
  }

  const displayName = identity?.name || identity?.email || 'Account';
  const initials = displayName.slice(0, 2).toUpperCase();
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-agri-border bg-agri-surface px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger className="ui-press ui-focus size-10 rounded-control text-agri-text hover:bg-agri-field hover:text-agri-text" />
        {title && (
          <h1 className="truncate text-base font-semibold text-agri-text sm:text-lg max-[280px]:sr-only">
            {title}
          </h1>
        )}
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <NotificationsPanel />
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                aria-label="Open account menu"
                className="ui-press ui-focus h-11 gap-2 rounded-control px-2 text-agri-text hover:bg-agri-field hover:text-agri-text"
              />
            }
          >
            <span className="relative flex size-8 items-center justify-center overflow-hidden rounded-full bg-agri-forest text-xs font-semibold text-agri-surface">
              {profileQuery.data?.avatar ? (
                <Image
                  src={profileQuery.data.avatar}
                  alt=""
                  fill
                  sizes="32px"
                  unoptimized
                  className="object-cover"
                />
              ) : (
                initials
              )}
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-52 rounded-panel border-agri-border bg-agri-surface p-2 text-agri-text"
          >
            {/* FIX: Wrapped items in DropdownMenuGroup */}
            <DropdownMenuGroup>
              <DropdownMenuLabel className="px-3 py-2">
                My account
              </DropdownMenuLabel>
              <DropdownMenuItem
                render={<Link href="/profile" />}
                className="rounded-row px-3 py-2 focus:bg-agri-field focus:text-agri-text"
              >
                <UserRound className="mr-2 size-4" /> Profile
              </DropdownMenuItem>
              <DropdownMenuItem className="rounded-row px-3 py-2 focus:bg-agri-field focus:text-agri-text">
                <Settings className="mr-2 size-4" /> Settings
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator className="bg-[#D4DAC8]" />

            {/* FIX: Wrapped logout in its own group to satisfy Base UI context requirements */}
            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={handleLogout}
                className="rounded-row px-3 py-2 text-agri-error-text focus:bg-agri-error-bg focus:text-agri-error-text"
              >
                <LogOut className="mr-2 size-4" /> Log Out
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

export function AppShell({
  title,
  showTopBarTitle = false,
  children,
}: {
  title: string;
  showTopBarTitle?: boolean;
  children: ReactNode;
}) {
  return (
    <PressFeedbackRoot>
      <AppSidebar />
      <SidebarInset className="min-w-0 bg-agri-canvas">
        <TopBar title={showTopBarTitle ? title : undefined} />
        <div className="flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
      </SidebarInset>
    </PressFeedbackRoot>
  );
}

function PressFeedbackRoot({ children }: { children: ReactNode }) {
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const feedbackRoot = rootRef.current;
    if (feedbackRoot === null) return;
    const scope: HTMLDivElement = feedbackRoot;

    const startedAt = new WeakMap<HTMLElement, number>();
    const releaseTimers = new WeakMap<
      HTMLElement,
      ReturnType<typeof setTimeout>
    >();
    let active: HTMLElement | null = null;

    function begin(element: HTMLElement, x?: number, y?: number) {
      if (
        element.hasAttribute('disabled') ||
        element.getAttribute('aria-disabled') === 'true'
      )
        return;
      const bounds = element.getBoundingClientRect();
      const depth = element.classList.contains('ui-press--surface')
        ? 0.985
        : Math.max(
            0.9,
            Math.min(0.985, 1 - 8 / (bounds.width + bounds.height))
          );
      element.style.setProperty('--ui-press-scale', String(depth));
      element.style.setProperty(
        '--ui-px',
        `${x === undefined ? 50 : ((x - bounds.left) / bounds.width) * 100}%`
      );
      element.style.setProperty(
        '--ui-py',
        `${y === undefined ? 50 : ((y - bounds.top) / bounds.height) * 100}%`
      );
      const oldTimer = releaseTimers.get(element);
      if (oldTimer) clearTimeout(oldTimer);
      startedAt.set(element, performance.now());
      element.setAttribute('data-pressed', '');
      active = element;
    }

    function end(element: HTMLElement | null) {
      if (!element?.hasAttribute('data-pressed')) return;
      const held = performance.now() - (startedAt.get(element) ?? 0);
      const timer = setTimeout(
        () => {
          element.removeAttribute('data-pressed');
          releaseTimers.delete(element);
        },
        Math.max(0, 90 - held)
      );
      releaseTimers.set(element, timer);
      if (active === element) active = null;
    }

    function pointerDown(event: PointerEvent) {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const element = target.closest<HTMLElement>('.ui-press, .ui-dim');
      if (element && scope.contains(element))
        begin(element, event.clientX, event.clientY);
    }

    function keyDown(event: KeyboardEvent) {
      if (event.repeat || (event.key !== ' ' && event.key !== 'Enter')) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const element = target.closest<HTMLElement>('.ui-press, .ui-dim');
      if (!element || !scope.contains(element)) return;
      if (event.key === ' ' && element instanceof HTMLAnchorElement) return;
      begin(element);
    }

    function keyUp(event: KeyboardEvent) {
      if (event.key === ' ' || event.key === 'Enter') {
        const target = event.target;
        if (target instanceof Element)
          end(target.closest<HTMLElement>('.ui-press, .ui-dim'));
      }
    }

    function focusOut(event: FocusEvent) {
      const target = event.target;
      if (target instanceof Element)
        end(target.closest<HTMLElement>('.ui-press, .ui-dim'));
    }

    function pointerUp() {
      end(active);
    }

    scope.addEventListener('pointerdown', pointerDown, {
      passive: true,
    });
    document.addEventListener('pointerup', pointerUp, { passive: true });
    document.addEventListener('pointercancel', pointerUp, { passive: true });
    scope.addEventListener('keydown', keyDown);
    scope.addEventListener('keyup', keyUp);
    scope.addEventListener('focusout', focusOut);

    return () => {
      scope.removeEventListener('pointerdown', pointerDown);
      document.removeEventListener('pointerup', pointerUp);
      document.removeEventListener('pointercancel', pointerUp);
      scope.removeEventListener('keydown', keyDown);
      scope.removeEventListener('keyup', keyUp);
      scope.removeEventListener('focusout', focusOut);
      if (active) {
        const timer = releaseTimers.get(active);
        if (timer) clearTimeout(timer);
        active.removeAttribute('data-pressed');
      }
    };
  }, []);

  return (
    <div ref={rootRef} className="app-shell flex min-h-svh w-full">
      {children}
    </div>
  );
}
