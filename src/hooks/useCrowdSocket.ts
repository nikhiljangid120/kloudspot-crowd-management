import { useEffect, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { API_BASE_URL } from '../api/kloudspotApi';
import type { LiveOccupancyEvent, SocketAlert } from '../types';

export function useCrowdSocket(token: string | null, activeSiteId: string) {
  const [connected, setConnected] = useState(false);
  const [alerts, setAlerts] = useState<SocketAlert[]>([]);
  const [liveOccupancy, setLiveOccupancy] = useState<number | null>(null);

  useEffect(() => {
    if (!token) return;

    const socket: Socket = io(API_BASE_URL, {
      transports: ['websocket', 'polling'],
      auth: { token },
    });

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('alert', (data: Record<string, unknown>) => {
      if (data.siteId && activeSiteId && data.siteId !== activeSiteId) {
        return;
      }
      const alert: SocketAlert = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        action: String(data.action ?? data.eventType ?? 'entry'),
        personName: data.personName ? String(data.personName) : undefined,
        zoneName: data.zoneName ? String(data.zoneName) : undefined,
        siteId: data.siteId ? String(data.siteId) : undefined,
        severity: String(data.severity ?? 'medium'),
        timestamp: new Date().toLocaleTimeString(),
        message:
          typeof data.message === 'string'
            ? data.message
            : `${String(data.personName ?? 'Visitor')} ${String(data.action ?? 'entered')} ${String(data.zoneName ?? 'zone')}`,
      };
      setAlerts((prev) => [alert, ...prev].slice(0, 25));
    });

    socket.on('live_occupancy', (data: LiveOccupancyEvent) => {
      if (data.siteId && activeSiteId && data.siteId !== activeSiteId) {
        return;
      }
      const nextCount = data.occupancy ?? data.count;
      if (typeof nextCount === 'number') {
        setLiveOccupancy(nextCount);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [token, activeSiteId]);

  return { connected, alerts, liveOccupancy, setAlerts };
}
