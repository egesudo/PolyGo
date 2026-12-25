import { AlertTriangle, RotateCcw, UserPlus } from 'lucide-react';
import type { AiError } from '../lib/aiClient';

interface AiErrorNoticeProps {
  error: AiError;
  onRetry: () => void;
  onCreateAccount?: () => void;
  className?: string;
}

/** Friendly, actionable message for a failed AI request. */
export default function AiErrorNotice({ error, onRetry, onCreateAccount, className = '' }: AiErrorNoticeProps) {
  const showAccount = error.code === 'quota' && onCreateAccount && /account/i.test(error.message);
  return (
    <div
      role="alert"
      className={`flex flex-col items-center gap-4 rounded-3xl border-4 border-black bg-white p-6 text-center shadow-[6px_6px_0_0_#000] ${className}`}
    >
      <AlertTriangle size={32} className="text-rose-500" aria-hidden="true" />
      <p className="max-w-sm font-bold text-slate-900">{error.message}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {error.code !== 'quota' && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-yellow-300 px-5 py-2.5 font-black uppercase text-black"
          >
            <RotateCcw size={16} aria-hidden="true" /> Try again
          </button>
        )}
        {showAccount && (
          <button
            type="button"
            onClick={onCreateAccount}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-blue-600 px-5 py-2.5 font-black uppercase text-white"
          >
            <UserPlus size={16} aria-hidden="true" /> Create free account
          </button>
        )}
      </div>
    </div>
  );
}
