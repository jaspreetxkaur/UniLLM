import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal.jsx';

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = true,
  loading = false
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-sm">
      <div className="flex flex-col gap-5 text-xs">
        <div className="flex items-start gap-3 text-[#A1A5AD] leading-relaxed">
          {destructive && (
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
          )}
          <p className="pt-0.5">{message}</p>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#292D34]">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-[#15181D] hover:bg-[#20242B] border border-[#292D34] text-white font-medium transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              destructive
                ? 'bg-rose-500 hover:bg-rose-400 text-white'
                : 'bg-white hover:bg-neutral-200 text-black'
            } disabled:opacity-50`}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}

