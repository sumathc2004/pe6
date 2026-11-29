'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, ChevronDown, LogOut, Menu, Plus, Settings2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { RefreshButton } from '@/components/ui/refresh-button';
import { rupees } from '@/lib/format';
import { routes } from '@/config/routes';
import { Avatar } from '@/components/ui/avatar';
import { BrandLogo } from '@/components/brand/brand-logo';
import { useSession } from '@/features/auth/session-context';
import { useAnnouncements } from '@/features/announcements/announcement-center';
import { usePayoutEligibility } from '@/features/imps/use-payout-eligibility';
import { AddCreditDialog } from '@/features/wallet/add-credit-dialog';
import { useWallet } from '@/features/wallet/use-wallet';
import { useNavigationHistory } from './navigation-history';

function AccountMenu() {
  const { user, signOut } = useSession();
  const { markTopLevel } = useNavigationHistory();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex shrink-0 items-center gap-2.5 rounded-lg py-1 transition hover:bg-slate-100 sm:pr-2 sm:pl-1"
      >
        <Avatar name={user.fullName || user.username} size={34} />
        <span className="hidden min-w-0 text-left md:block">
          <span className="block max-w-40 truncate text-[13px] font-semibold text-ink-900">{user.fullName || user.username}</span>
          <span className="block max-w-40 truncate text-[11.5px] text-slate-500">
            {user.storeName || user.username}
            {user.roleName ? ` · ${user.roleName}` : ''}
          </span>
        </span>
        <ChevronDown className={cn('size-4 text-slate-400 transition-transform max-sm:hidden', open && 'rotate-180')} />
      </button>
      {open && (
        <div role="menu" className="absolute top-[calc(100%+8px)] right-0 z-30 w-60 animate-pop rounded-lg border border-slate-200 bg-white p-1.5 shadow-lift">
          <div className="border-b border-slate-100 px-3 pt-2 pb-3">
            <p className="truncate text-sm font-semibold text-ink-900">{user.fullName}</p>
            <p className="truncate text-[12px] text-slate-500">Login ID {user.username}</p>
          </div>
          <Link
            href={routes.profile}
            role="menuitem"
            onClick={() => {
              markTopLevel();
              setOpen(false);
            }}
            className="mt-1 flex items-center gap-2.5 rounded-md px-3 py-2.5 text-[13.5px] font-medium text-ink-800 hover:bg-gold-50"
          >
            <Settings2 className="size-4 text-slate-500" /> Profile & security
          </Link>
          <button type="button" role="menuitem" onClick={signOut} className="flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-[13.5px] font-medium text-rose-600 hover:bg-rose-50">
            <LogOut className="size-4" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

/** One of the three wallet figures: a small gold label over the amount. */
function Figure({ label, value, title, className }: { label: string; value: string; title: string; className?: string }) {
  return (
    <span className={cn('flex min-w-0 flex-col px-3 leading-tight', className)} title={title}>
      <span className="text-[9.5px] font-semibold tracking-[0.16em] text-gold-400 uppercase">{label}</span>
      <span className="text-[14px] font-bold whitespace-nowrap tabular">{value}</span>
    </span>
  );
}

/**
 * The slim bar above every page: the menu button on small screens, the logo (fixed here, whatever the menu is doing), who you are signed in as, the
 * wallet split into Total, Bills and Payout (with Add credit for admins), announcements and the account menu.
 *   Total  — the live wallet balance
 *   Payout — what can still be sent today (Pg/PayoutEligibleToday, "remainingToday")
 *   Bills  — the rest: Total − Payout (never below zero)
 */
export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { user, isAdmin } = useSession();
  const { items, openAll } = useAnnouncements();
  const { markTopLevel } = useNavigationHistory();
  const wallet = useWallet();
  const [crediting, setCrediting] = useState(false);
  const balance = wallet.data?.currentBalance ?? user.balanceAtLogin;
  const eligibility = usePayoutEligibility();
  // Unknown until the payments service answers — never shown as zero, and never guessed.
  const payout = eligibility.isError ? null : (eligibility.data?.remainingToday ?? null);
  const bills = payout === null ? null : Math.max(0, Math.round((balance - payout) * 100) / 100);
  const amount = (n: number | null) => (n !== null ? rupees(n) : eligibility.isError ? '—' : '…');
  const unavailable = eligibility.isError ? eligibility.error.message : null;
  const split = {
    bills: { label: 'Bills', value: amount(bills), title: unavailable ?? 'Total minus payout' },
    payout: { label: 'Payout', value: amount(payout), title: unavailable ?? 'Can still be sent today' },
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="flex h-14 w-full items-center gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
        <button type="button" onClick={onOpenMenu} className="grid size-8 shrink-0 place-items-center rounded-md text-ink-800 hover:bg-slate-100 sm:size-10 lg:hidden" aria-label="Open menu">
          <Menu className="size-5" />
        </button>
        <Link href={routes.home} onClick={markTopLevel} className="shrink-0" aria-label="PE6 Payments — dashboard">
          <BrandLogo height={22} priority className="sm:hidden" />
          <BrandLogo height={32} priority className="max-sm:hidden" />
        </Link>
        <p className="ml-3 hidden border-l border-slate-200 pl-4 text-[12px] font-semibold tracking-[0.16em] text-slate-400 uppercase xl:block">
          {user.roleName || 'Counter'} <span className="mx-1.5 text-gold-500">/</span> {user.storeName || user.username}
        </p>

        <div className="ml-auto flex min-w-0 items-center gap-1.5 sm:gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-ink-950 py-1 pr-1 text-white">
            <div className="flex items-center divide-x divide-white/15">
              <Figure label="Total" value={rupees(balance)} title="Wallet balance" />
              <Figure {...split.bills} className="hidden sm:flex" />
              <Figure {...split.payout} className="hidden sm:flex" />
            </div>
            <RefreshButton onRefresh={() => Promise.all([wallet.refetch(), eligibility.refetch()])} title="Refresh balances" variant="onDark" className="ml-0.5 size-7 shrink-0" iconClassName="[&_svg]:size-3.5" />
            {isAdmin && (
              <button
                type="button"
                onClick={() => setCrediting(true)}
                className="inline-flex items-center gap-1 rounded-md bg-gold-500 px-2.5 py-1.5 text-[12px] font-semibold text-ink-950 transition hover:bg-gold-400 max-sm:hidden"
              >
                <Plus className="size-3.5" />
                <span className="hidden sm:inline">Add credit</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={openAll}
            disabled={items.length === 0}
            className="relative grid size-9 shrink-0 place-items-center rounded-md text-slate-500 sm:size-10 transition hover:bg-slate-100 hover:text-ink-900 disabled:opacity-50"
            aria-label={items.length ? `${items.length} announcements` : 'No announcements'}
            title={items.length ? 'Announcements' : 'Nothing new'}
          >
            <Bell className="size-5" />
            {items.length > 0 && (
              <span className="absolute top-1.5 right-1.5 grid min-w-4 place-items-center rounded-full bg-gold-500 px-1 text-[10px] font-bold text-ink-950 ring-2 ring-white">{items.length}</span>
            )}
          </button>

          <AccountMenu />
        </div>
      </div>
      {/* Phones have no room beside the total: the split sits on its own thin row. */}
      <div className="flex justify-center divide-x divide-white/15 bg-ink-950 py-1 text-white sm:hidden">
        <Figure {...split.bills} className="flex-1 items-center" />
        <Figure {...split.payout} className="flex-1 items-center" />
      </div>
      {isAdmin && <AddCreditDialog open={crediting} onClose={() => setCrediting(false)} />}
    </header>
  );
}
