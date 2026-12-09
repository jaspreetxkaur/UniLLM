import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext.jsx';

const RealtimeContext = createContext(null);

export function RealtimeProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const socketRef = useRef(null);
  const listenersRef = useRef(new Map());
  const [connected, setConnected] = useState(false);
  const [notifications, setNotifications] = useState([
    {
      id: 'sys-ready',
      title: 'Gateway Telemetry Connected',
      message: 'Real-time Socket.IO stream armed for gateway requests, budget updates, and policy events.',
      severity: 'info',
      timestamp: 'Just now',
      read: false
    }
  ]);

  const pushNotification = useCallback((item) => {
    setNotifications((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toLocaleTimeString(),
        read: false,
        ...item
      },
      ...prev.slice(0, 24)
    ]);
  }, []);

  const markRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const subscribe = useCallback((eventName, handler) => {
    if (!listenersRef.current.has(eventName)) {
      listenersRef.current.set(eventName, new Set());
    }
    listenersRef.current.get(eventName).add(handler);
    return () => {
      listenersRef.current.get(eventName)?.delete(handler);
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setConnected(false);
      return;
    }

    const socket = io(window.location.origin, {
      withCredentials: true,
      transports: ['websocket', 'polling']
    });
    socketRef.current = socket;

    const dispatch = (eventName, payload) => {
      const set = listenersRef.current.get(eventName);
      if (set) {
        set.forEach((fn) => {
          try {
            fn(payload);
          } catch {}
        });
      }
    };

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('gateway:request', (payload) => {
      dispatch('gateway:request', payload);
      if (payload.status === 'blocked' || payload.status === 'failed') {
        pushNotification({
          title: `Gateway ${payload.status === 'blocked' ? 'Budget Blocked' : 'Request Failed'}`,
          message: `${payload.model} returned HTTP ${payload.statusCode}`,
          severity: payload.status === 'blocked' ? 'warning' : 'critical'
        });
      }
    });

    socket.on('budget:updated', (payload) => {
      dispatch('budget:updated', payload);
      pushNotification({
        title: 'Organization Budget Updated',
        message: `Monthly cap set to $${payload.monthlyBudgetUsd} (Alert at ${payload.alertThresholdPercent}%)`,
        severity: 'info'
      });
    });

    socket.on('workspace:created', (payload) => {
      dispatch('workspace:created', payload);
      pushNotification({
        title: 'Workspace Created',
        message: `Environment "${payload.name}" is now active.`,
        severity: 'info'
      });
    });

    socket.on('workspace:deleted', (payload) => {
      dispatch('workspace:deleted', payload);
    });

    socket.on('policy:changed', (payload) => {
      dispatch('policy:changed', payload);
      pushNotification({
        title: `Routing Policy ${payload.action}`,
        message: payload.policyName ? `"${payload.policyName}" updated.` : 'Routing rule updated.',
        severity: 'info'
      });
    });

    socket.on('key:revoked', (payload) => {
      dispatch('key:revoked', payload);
      pushNotification({
        title: 'API Key Revoked',
        message: `${payload.keyName} (${payload.keyPrefix}) was revoked.`,
        severity: 'warning'
      });
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [isAuthenticated, pushNotification]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <RealtimeContext.Provider
      value={{
        connected,
        notifications,
        unreadCount,
        markRead,
        markAllRead,
        pushNotification,
        subscribe
      }}
    >
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime() {
  const ctx = useContext(RealtimeContext);
  if (!ctx) throw new Error('useRealtime must be used within RealtimeProvider');
  return ctx;
}

