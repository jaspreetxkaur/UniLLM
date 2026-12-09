import { useState } from 'react';
import { BellRing, Info, Send } from 'lucide-react';
import { useToast } from '../../context/ToastContext.jsx';

export default function AdminAlertsPage() {
  const { toast } = useToast();
  const [rules, setRules] = useState([
    { id: 'al-1', metric: 'Monthly Budget >= 80%', channel: 'Slack #ai-ops', enabled: true },
    { id: 'al-2', metric: 'Upstream Provider 429 Burst > 5/min', channel: 'PagerDuty On-Call', enabled: true },
    { id: 'al-3', metric: 'Failover Cascade Triggered', channel: 'Webhook Security Sink', enabled: false }
  ]);

  const toggleRule = (id) => {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
    toast.info('Alert rule preview state updated (Sandbox)');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-normal text-white tracking-tight">
            Budget &amp; Incident Alerts
          </h1>
          <p className="text-xs text-[#A1A5AD] mt-1">
            External alerting channel configuration preview (Slack, PagerDuty, Email).
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[11px] font-mono text-amber-300 w-fit">
          <Info className="w-3.5 h-3.5" />
          External Alert Sinks: Sandbox Preview
        </span>
      </div>

      <div className="space-y-3">
        {rules.map((r) => (
          <div
            key={r.id}
            className="p-4 rounded-xl bg-[#101216] border border-[#292D34] flex items-center justify-between gap-4 text-xs"
          >
            <div className="flex items-center gap-3">
              <BellRing className="w-4 h-4 text-emerald-400" />
              <div>
                <div className="font-semibold text-white">{r.metric}</div>
                <div className="text-[#A1A5AD] mt-0.5">Destination: {r.channel}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleRule(r.id)}
              className={`px-3 py-1 rounded-full font-mono text-[10px] uppercase border ${
                r.enabled
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : 'bg-[#15181D] text-[#A1A5AD] border-[#292D34]'
              }`}
            >
              {r.enabled ? 'Enabled' : 'Paused'}
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => toast.success('Simulated test alert dispatched to active channels')}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold"
      >
        <Send className="w-3.5 h-3.5" />
        Send Test Alert Payload
      </button>
    </div>
  );
}

