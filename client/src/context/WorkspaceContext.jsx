import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { workspaceService } from '../services/workspaceService.js';
import { useAuth } from './AuthContext.jsx';

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspace, setActiveWorkspaceState] = useState(null);
  const [loading, setLoading] = useState(false);

  const refreshWorkspaces = useCallback(async () => {
    if (!isAuthenticated) {
      setWorkspaces([]);
      setActiveWorkspaceState(null);
      return [];
    }

    setLoading(true);
    try {
      const res = await workspaceService.listWorkspaces();
      const list = res?.workspaces || [];
      setWorkspaces(list);

      let savedId = null;
      try {
        savedId = localStorage.getItem('unillm_active_workspace_id');
      } catch {}

      const matched =
        list.find((w) => w.id === savedId) ||
        list.find((w) => w.isDefault) ||
        list[0] ||
        null;

      setActiveWorkspaceState(matched);
      if (matched) {
        try {
          localStorage.setItem('unillm_active_workspace_id', matched.id);
        } catch {}
      }
      return list;
    } catch {
      return [];
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshWorkspaces();
  }, [refreshWorkspaces]);

  const selectWorkspace = useCallback((workspace) => {
    setActiveWorkspaceState(workspace);
    if (workspace?.id) {
      try {
        localStorage.setItem('unillm_active_workspace_id', workspace.id);
      } catch {}
    }
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        activeWorkspace,
        loading,
        selectWorkspace,
        refreshWorkspaces
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used within WorkspaceProvider');
  return ctx;
}

