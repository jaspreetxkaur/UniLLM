import { useState } from 'react';
import { Bell, CheckCheck, Radio, Send, Webhook } from 'lucide-react';
import { useRealtime } from '../../context/RealtimeContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function NotificationsPage() {
  const { connected, notifications, unreadCount, markRead, markAllRead, pushNotification } =
    useRealtime();
  const toast = useToast();

  const [webhookUrl, setWebhookUrl] = useState('https://hooks.internal.company/unillm-alerts');

  const handleTestWebhook = (e) => {
    e.preventDefault();
    pushNotification({
      id: `sim-${Date.now()}`,
      type: 'webhook_test',
      title: 'Webhook Ping Dispatched (Preview)',
      message: `Simulated alert payload tested against ${webhookUrl}`,
      timestamp: new Date().toISOString(),
      read: false
    });
    toast.success('Simulated webhook test event pushed to live feed');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-normal text-white tracking-tight">
            Notifications &amp; Event Stream
          </h1>
          <p className="text-xs text-[#A1A5AD] mt-1">
            Real-time Socket.IO gateway events, key revocations, policy edits, and workspace activity.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono border ${
              connected
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-[#15181D] border-[#292D34] text-[#A1A5AD]'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            {connected ? 'Socket Connected' : 'Connecting...'}
          </span>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#101216] hover:bg-[#15181D] border border-[#292D34] text-xs font-medium text-white"
            >
              <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
              Mark All Read ({unreadCount})
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-xl bg-[#101216] border border-[#292D34] overflow-hidden">
          <div className="px-5 py-3.5 bg-[#0B0C0D] border-b border-[#292D34] flex items-center justify-between text-xs font-semibold text-white">
            <span className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-emerald-400" />
              Live Event Stream
            </span>
            <span className="font-mono text-[11px] text-[#A1A5AD]">
              {notifications.length} events
            </span>
          </div>

          {notifications.length === 0 ? (
            <div className="p-10 text-center text-xs text-[#6E7681]">
              No events captured yet in this session. Execute prompts or update policies to see live Socket.IO notifications.
            </div>
          ) : (
            <ul className="divide-y divide-[#292D34]">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  onClick={() => markRead(n.id)}
                  className={`px-5 py-4 flex items-start justify-between gap-4 cursor-pointer transition-colors ${
                    n.read ? 'hover:bg-[#15181D]/40' : 'bg-emerald-500/5 hover:bg-emerald-500/10'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {!n.read && <span className="w-2 h-2 rounded-full bg-emerald-400" />}
                      <span className="text-xs font-semibold text-white">{n.title}</span>
                    </div>
                    <p className="text-xs text-[#A1A5AD]">{n.message}</p>
                  </div>
                  <span className="text-[10px] font-mono text-[#6E7681] shrink-0">
                    {n.timestamp ? new Date(n.timestamp).toLocaleTimeString() : 'Just now'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form
          onSubmit={handleTestWebhook}
          className="rounded-xl bg-[#101216] border border-[#292D34] p-5 space-y-4 text-xs h-fit"
        >
          <div className="flex items-center justify-between border-b border-[#292D34] pb-3">
            <span className="flex items-center gap-2 font-semibold text-white">
              <Webhook className="w-4 h-4 text-emerald-400" />
              Webhook Alerts
            </span>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
              Preview
            </span>
          </div>

          <div>
            <label htmlFor="wh-url" className="block font-medium text-[#F5F5F5] mb-1.5">
              Destination Webhook Endpoint
            </label>
            <input
              id="wh-url"
              type="url"
              required
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white focus:outline-none focus:border-emerald-400"
            />
          </div>

          <p className="text-[11px] text-[#A1A5AD] leading-relaxed">
            External Slack/PagerDuty webhook dispatching is simulated in this environment; live in-app
            events arrive automatically over authenticated Socket.IO rooms.
          </p>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-white hover:bg-neutral-200 text-black font-semibold"
          >
            <Send className="w-3.5 h-3.5" />
            Trigger Test Event
          </button>
        </form>
      </div>
    </div>
  );
}

