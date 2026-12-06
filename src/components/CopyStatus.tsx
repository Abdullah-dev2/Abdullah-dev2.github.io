import type { CopyState } from '../lib/hooks';

export interface CopyStatusProps {
  state: CopyState;
}

export function CopyStatus({ state }: CopyStatusProps) {
  let message = '';
  if (state === 'copied') {
    message = 'Email address copied.';
  } else if (state === 'failed') {
    message = 'Copy blocked. The address is shown in the Contact section.';
  }

  return (
    <p role="status" aria-live="polite" className="sr-only">
      {message}
    </p>
  );
}
