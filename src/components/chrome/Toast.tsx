import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  tone: 'success' | 'error';
  text: string;
}

export interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const isError = toast.tone === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      className="pointer-events-none fixed inset-x-0 bottom-5 z-[60] flex justify-center px-4"
    >
      <div
        className={[
          'pointer-events-auto inline-flex max-w-md items-center gap-2.5 rounded-full border px-4 py-2.5 text-sm font-medium shadow-[0_12px_32px_-8px_rgba(20,22,25,0.22)]',
          isError
            ? 'border-burgundy/30 bg-white text-burgundy'
            : 'border-ink/15 bg-ink text-white',
        ].join(' ')}
      >
        {isError ? (
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6EE7B7]" aria-hidden="true" />
        )}
        <span>{toast.text}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className={[
            '-my-2 -mr-2 ml-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors sm:my-0 sm:mr-0 sm:h-7 sm:w-7',
            isError ? 'hover:bg-burgundy/10' : 'hover:bg-white/15',
          ].join(' ')}
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
