import { AlertCircle, Inbox, Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading...', className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-2.5 py-10 text-xs text-[#A1A5AD] ${className}`}>
      <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, description, action = null }) {
  return (
    <div className="p-10 text-center flex flex-col items-center justify-center gap-3">
      <div className="w-11 h-11 rounded-xl bg-[#15181D] border border-[#292D34] flex items-center justify-center text-[#A1A5AD]">
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        {description && <p className="text-xs text-[#A1A5AD] mt-1 max-w-sm mx-auto">{description}</p>}
      </div>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}

export function ErrorBanner({ message, onRetry = null }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2.5">
        <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-semibold shrink-0 transition-colors"
        >
          Retry
        </button>
      )}
    </div>
  );
}

