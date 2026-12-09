import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useRealtime } from '../../context/RealtimeContext.jsx';

export function NotificationDrawer({ open, onClose }) {
  const { notifications, markRead, markAllRead, connected } = useRealtime();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]" onClick={onClose}>
      <aside
        aria-label="Notification inbox"
        onClick={(e) => e.stopPropagation()}
        className="w-80 max-w-full h-full bg-[#090B10] border-l border-[#1B1F2E] shadow-2xl flex flex-col justify-between text-white animate-fade-in-up"
      >
        <div className="flex flex-col min-h-0 flex-1">
          <div className="h-16 border-b border-[#1B1F2E] px-5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <span className="font-sans font-bold text-sm text-white">Notification Inbox</span>
              <span
                className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-400' : 'bg-amber-400'}`}
                title={connected ? 'Live Socket.IO connected' : 'Connecting...'}
              />
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 hover:bg-[#161926] rounded-lg text-slate-400 hover:text-white"
              aria-label="Close notifications"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-y-auto flex-1 divide-y divide-[#1B1F2E]">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#8E98B0]">
                No active notifications. Gateway running smoothly.
              </div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  className={`p-4 transition-colors relative ${
                    item.read ? 'bg-[#090B10]' : 'bg-[#10121A]'
                  } hover:bg-[#161926]`}
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                        item.severity === 'critical'
                          ? 'bg-rose-500'
                          : item.severity === 'warning'
                          ? 'bg-amber-400'
                          : 'bg-[#38BDF8]'
                      }`}
                    />
                    <div className="flex flex-col gap-1 pr-12">
                      <span className="text-xs font-semibold text-white">{item.title}</span>
                      <span className="text-[11px] text-[#8E98B0] leading-relaxed">{item.message}</span>
                      <span className="text-[9px] text-[#8E98B0]/70 font-mono">{item.timestamp}</span>
                    </div>
                  </div>
                  {!item.read && (
                    <button
                      type="button"
                      onClick={() => markRead(item.id)}
                      className="absolute right-3 top-3.5 text-[10px] text-[#38BDF8] font-mono hover:underline"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="p-4 border-t border-[#1B1F2E] bg-[#07080B] flex items-center justify-between text-xs text-[#8E98B0]">
          <span className="font-mono text-[10px]">
            {connected ? 'Realtime Socket Active' : 'Socket Standby'}
          </span>
          <button
            type="button"
            onClick={markAllRead}
            className="font-semibold text-[#38BDF8] hover:underline text-xs"
          >
            Mark all read
          </button>
        </div>
      </aside>
    </div>
  );
}

