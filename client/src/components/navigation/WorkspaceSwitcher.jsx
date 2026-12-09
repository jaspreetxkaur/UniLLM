import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Plus } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export function WorkspaceSwitcher() {
  const { workspaces, activeWorkspace, selectWorkspace, refreshWorkspaces } = useWorkspace();
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) refreshWorkspaces();
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={open}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[rgba(242,239,232,0.12)] bg-[#141615] hover:bg-[#1A1D1B] hover:border-[rgba(242,239,232,0.22)] transition-all text-xs font-semibold text-[#F2EFE8]"
      >
        <span className="w-2 h-2 rounded-full bg-[#42D6A4] shadow-[0_0_8px_rgba(66,214,164,0.4)]" />
        <span className="font-bold max-w-[120px] sm:max-w-[180px] truncate">
          {activeWorkspace?.name || 'Default Workspace'}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-[#A6A39C]" />
      </button>

      {open && (
        <div className="absolute left-0 mt-2 w-64 bg-[#141615] border border-[rgba(242,239,232,0.14)] rounded-xl shadow-2xl p-2 z-50 flex flex-col gap-1 text-[#F2EFE8] animate-fade-in-up">
          <div className="px-3 py-1.5 text-[9px] font-mono font-bold text-[#A6A39C] uppercase tracking-widest">
            Switch Workspace
          </div>
          <div className="flex flex-col gap-1 max-h-48 overflow-y-auto">
            {workspaces.length === 0 ? (
              <div className="px-3 py-2 text-xs text-[#A6A39C]">Loading workspaces...</div>
            ) : (
              workspaces.map((ws) => {
                const isSelected = activeWorkspace?.id === ws.id;
                return (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() => {
                      selectWorkspace(ws);
                      toast.success(`Active workspace: ${ws.name}`);
                      setOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between text-xs transition-colors ${
                      isSelected
                        ? 'bg-[#161926] text-white border border-[#38BDF8]/30 font-bold'
                        : 'hover:bg-[#161926]/70 text-[#8E98B0] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          isSelected ? 'bg-[#38BDF8]' : 'bg-[#56617A]'
                        }`}
                      />
                      <span className="truncate">{ws.name}</span>
                    </span>
                    {ws.isDefault && (
                      <span className="text-[9px] text-[#8E98B0] font-mono px-1.5 py-0.5 rounded bg-[#07080B]">
                        Default
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
          {isAdmin && (
            <>
              <div className="border-t border-[rgba(242,239,232,0.08)] my-1" />
              <Link
                to="/admin/teams"
                onClick={() => setOpen(false)}
                className="w-full text-left px-3 py-2 hover:bg-[#1A1D1B] text-[#42D6A4] rounded-lg flex items-center gap-1.5 font-medium text-xs transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Manage Workspaces</span>
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}

