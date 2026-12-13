import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowUpRight01Icon, Cancel01Icon } from '@/lib/hugeicons';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'wm_talent_popup_dismissed_v1';
const SHOW_DELAY_MS = 2500;

const programs = [
  {
    id: 'fynolabs-experts',
    name: 'FynoLabs Experts',
    tag: 'Remote contracts',
    description: 'Remote AI training and evaluation roles for engineers, scientists and domain experts.',
    href: 'https://experts.fynolabs.si',
    host: 'experts.fynolabs.si',
  },
  {
    id: 'xocket-data-labs',
    name: 'Xocket Data Labs',
    tag: 'Expert network',
    description: 'Join 3,000+ experts training frontier AI models across tech, STEM and medicine.',
    href: 'https://datalabs.xocket.sh',
    host: 'datalabs.xocket.sh',
  },
] as const;

function wasDismissed() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function rememberDismissal() {
  try {
    window.localStorage.setItem(STORAGE_KEY, '1');
  } catch {
    // Storage unavailable (private mode etc.): popup just shows again next visit.
  }
}

export function TalentPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (wasDismissed()) return;
    const timer = window.setTimeout(() => {
      setOpen(true);
      trackEvent('talent_popup_shown', {});
    }, SHOW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close('escape');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  function close(reason: string) {
    setOpen(false);
    rememberDismissal();
    trackEvent('talent_popup_dismissed', { reason });
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          role="dialog"
          aria-labelledby="talent-popup-title"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          className={cn(
            'fixed right-4 bottom-4 left-4 z-50 sm:left-auto sm:w-[400px]',
            'rounded-4xl p-2',
            'bg-gray-100 dark:bg-neutral-800',
            'shadow-[inset_0_1px_0_0_var(--color-gray-200),inset_0_2px_0_0_rgba(255,255,255,1),0_24px_48px_-12px_rgba(0,0,0,0.18)]',
            'dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),0_24px_48px_-12px_rgba(0,0,0,0.6)]',
          )}
        >
          <div className="flex items-start justify-between gap-4 px-3 pt-2 pb-3">
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                Join as talent
              </span>
              <h2
                id="talent-popup-title"
                className="text-foreground text-lg leading-tight font-semibold tracking-tight text-balance"
              >
                Earn up to $100/hour training frontier AI
              </h2>
            </div>
            <button
              type="button"
              onClick={() => close('close_button')}
              aria-label="Close"
              className="text-muted-foreground hover:text-foreground -mr-1 rounded-full p-1.5 transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            >
              <HugeiconsIcon icon={Cancel01Icon} size={16} />
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            {programs.map((p) => (
              <a
                key={p.id}
                href={p.href}
                target="_blank"
                rel="noopener"
                onClick={() => {
                  trackEvent('talent_popup_click', { program: p.id });
                  rememberDismissal();
                }}
                className={cn(
                  'group flex items-center gap-3 rounded-[20px] p-3.5',
                  'bg-white dark:bg-black',
                  'border border-neutral-200/60 dark:border-white/5',
                  'transition-colors hover:border-neutral-300 dark:hover:border-white/15',
                  'focus-visible:ring-primary focus-visible:ring-2 focus-visible:outline-none',
                )}
              >
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-foreground truncate text-sm font-medium">{p.name}</span>
                    <span className="text-muted-foreground shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium dark:bg-neutral-800">
                      {p.tag}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-xs leading-relaxed">{p.description}</p>
                  <span className="text-muted-foreground/70 font-mono text-[11px]">{p.host}</span>
                </div>
                <span className="bg-foreground text-background flex size-8 shrink-0 items-center justify-center rounded-full transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                  <HugeiconsIcon icon={ArrowUpRight01Icon} size={16} />
                </span>
              </a>
            ))}
          </div>

          <p className="text-muted-foreground px-3 pt-2.5 pb-1 text-[11px]">
            Remote and flexible. Pick the roles that fit your expertise.
          </p>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
