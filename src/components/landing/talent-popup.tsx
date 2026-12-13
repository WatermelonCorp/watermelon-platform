import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowUpRight01Icon, Cancel01Icon } from '@/lib/hugeicons';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'wm_talent_popup_dismissed_v1';
const SHOW_DELAY_MS = 2500;

const ROLES_URL = 'https://experts.fynolabs.si';
const DATALABS_URL = 'https://datalabs.xocket.sh';

const highlights = [
  { value: '3,000+', label: 'experts' },
  { value: '50k+', label: 'tasks delivered' },
  { value: 'Remote', label: 'and flexible' },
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
        <motion.div
          key="talent-popup"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Backdrop: dims and blurs the page so the card is the focus */}
          <div
            aria-hidden
            onClick={() => close('backdrop')}
            className="absolute inset-0 bg-black/45 backdrop-blur-sm dark:bg-black/65"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="talent-popup-title"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className={cn(
              'relative w-full max-w-[440px] rounded-4xl p-2',
              'bg-gray-100 dark:bg-neutral-800',
              // Lime highlight ring and glow in the site's primary colour
              'ring-2 ring-lime-500/70 dark:ring-lime-400/50',
              'shadow-[inset_0_2px_0_0_rgba(255,255,255,1),0_0_0_6px_rgba(132,204,22,0.12),0_0_60px_-8px_rgba(132,204,22,0.55),0_30px_60px_-15px_rgba(0,0,0,0.35)]',
              'dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),0_0_0_6px_rgba(132,204,22,0.10),0_0_70px_-8px_rgba(132,204,22,0.45),0_30px_60px_-15px_rgba(0,0,0,0.7)]',
            )}
          >
            <button
              type="button"
              onClick={() => close('close_button')}
              aria-label="Close"
              className="text-muted-foreground hover:text-foreground absolute top-4 right-4 rounded-full p-1.5 transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            >
              <HugeiconsIcon icon={Cancel01Icon} size={16} />
            </button>

            <div className="flex flex-col items-center gap-2 px-6 pt-6 pb-5 text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-lime-600/30 bg-lime-500/10 px-2.5 py-1 text-[11px] font-medium text-lime-700 dark:text-lime-400">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-lime-500 opacity-75" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-lime-500" />
                </span>
                Now hiring talent
              </span>
              <h2
                id="talent-popup-title"
                className="text-foreground text-2xl leading-tight font-semibold tracking-tight text-balance"
              >
                Earn up to{' '}
                <span className="rounded-md bg-lime-500/15 px-1.5 text-lime-700 dark:text-lime-400">
                  $100/hour
                </span>{' '}
                training frontier AI
              </h2>
              <p className="text-muted-foreground max-w-[320px] text-sm text-balance">
                Join Xocket Data Labs and work on AI training and evaluation projects for top AI labs.
              </p>
            </div>

            <div
              className={cn(
                'flex flex-col gap-4 rounded-[20px] p-4',
                'bg-white dark:bg-black',
                'border border-neutral-200/60 dark:border-white/5',
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 flex-col">
                  <span className="text-foreground text-sm font-medium">Xocket Data Labs</span>
                  <span className="text-muted-foreground text-xs">
                    Elite experts for training frontier models
                  </span>
                </div>
                <a
                  href={DATALABS_URL}
                  target="_blank"
                  rel="noopener"
                  onClick={() => trackEvent('talent_popup_click', { target: 'datalabs' })}
                  className="text-muted-foreground hover:text-foreground flex shrink-0 items-center gap-0.5 text-xs font-medium transition-colors"
                >
                  Learn more
                  <HugeiconsIcon icon={ArrowUpRight01Icon} size={14} />
                </a>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {highlights.map((h) => (
                  <div
                    key={h.label}
                    className="flex flex-col items-center rounded-xl bg-gray-100 px-2 py-2 dark:bg-neutral-800"
                  >
                    <span className="text-foreground text-sm font-semibold tabular-nums">{h.value}</span>
                    <span className="text-muted-foreground text-[10px]">{h.label}</span>
                  </div>
                ))}
              </div>

              <a
                href={ROLES_URL}
                target="_blank"
                rel="noopener"
                onClick={() => {
                  trackEvent('talent_popup_click', { target: 'roles' });
                  rememberDismissal();
                }}
                className="from-primary/90 to-primary flex h-11 items-center justify-center gap-2 rounded-xl border border-lime-600 bg-linear-to-b text-sm font-medium text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4),inset_1px_0_0_0_rgba(255,255,255,0.3),inset_-1px_0_0_0_rgba(255,255,255,0.3),0_1px_2px_0_rgba(0,0,0,0.08),0_4px_6px_0_rgba(0,0,0,0.04)] transition-all text-shadow-2xs text-shadow-lime-600/45 hover:brightness-105 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-lime-500 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                Join as talent
                <HugeiconsIcon icon={ArrowUpRight01Icon} size={16} />
              </a>
            </div>

            <button
              type="button"
              onClick={() => close('maybe_later')}
              className="text-muted-foreground hover:text-foreground w-full pt-3 pb-2 text-xs transition-colors"
            >
              Maybe later
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
