import axios from 'axios';
import type {
  DemographicsPoint,
  DwellResponse,
  EntryExitResponse,
  FootfallResponse,
  OccupancyPoint,
  Site,
} from '../types';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://hiring-dev.internal.kloudspot.com';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('kloudspot_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function formatHourLabel(utc: number): string {
  return new Date(utc).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function normalizeOccupancy(raw: unknown): OccupancyPoint[] {
  const list = Array.isArray(raw)
    ? raw
    : ((raw as { buckets?: unknown[]; data?: unknown[]; records?: unknown[] })
        ?.buckets ??
      (raw as { data?: unknown[] })?.data ??
      (raw as { records?: unknown[] })?.records ??
      []);

  return list.map((item, idx) => {
    const row = item as Record<string, unknown>;
    const utc = Number(row.utc ?? row.timestamp ?? row.hourUtc ?? 0);
    const label =
      typeof row.local === 'string'
        ? row.local
        : typeof row.hour === 'string'
          ? row.hour
          : utc
            ? formatHourLabel(utc)
            : `${idx}:00`;
    const occupancy = Number(
      row.avg ?? row.avgOccupancy ?? row.occupancy ?? row.count ?? 0,
    );
    return { label, utc: utc || undefined, occupancy };
  });
}

function normalizeDemographics(raw: unknown): DemographicsPoint[] {
  const list = Array.isArray(raw)
    ? raw
    : ((raw as { buckets?: unknown[]; data?: unknown[]; records?: unknown[] })
        ?.buckets ??
      (raw as { data?: unknown[] })?.data ??
      (raw as { records?: unknown[] })?.records ??
      []);

  return list.map((item, idx) => {
    const row = item as Record<string, unknown>;
    const utc = Number(row.utc ?? row.timestamp ?? row.hourUtc ?? 0);
    const label =
      typeof row.local === 'string'
        ? row.local
        : typeof row.hour === 'string'
          ? row.hour
          : utc
            ? formatHourLabel(utc)
            : `${idx}:00`;
    return {
      label,
      utc: utc || undefined,
      male: Number(row.male ?? row.maleCount ?? 0),
      female: Number(row.female ?? row.femaleCount ?? 0),
    };
  });
}

export const kloudspotApi = {
  login: async (email: string, password: string): Promise<string> => {
    const res = await apiClient.post<{ token?: string; accessToken?: string }>(
      '/api/auth/login',
      { email, password },
    );
    const token = res.data.token || res.data.accessToken;
    if (!token) throw new Error('Token missing in login response');
    return token;
  },

  getSites: async (): Promise<Site[]> => {
    const res = await apiClient.get<Site[]>('/api/sites');
    return res.data;
  },

  startSim: () => apiClient.get('/api/sim/start'),
  stopSim: () => apiClient.get('/api/sim/stop'),

  getFootfall: async (
    siteId: string,
    fromUtc: number,
    toUtc: number,
  ): Promise<FootfallResponse> => {
    const res = await apiClient.post<FootfallResponse>(
      '/api/analytics/footfall',
      { siteId, fromUtc, toUtc },
    );
    return res.data;
  },

  getDwell: async (
    siteId: string,
    fromUtc: number,
    toUtc: number,
  ): Promise<DwellResponse> => {
    const res = await apiClient.post<DwellResponse>('/api/analytics/dwell', {
      siteId,
      fromUtc,
      toUtc,
    });
    return res.data;
  },

  getOccupancy: async (
    siteId: string,
    fromUtc: number,
    toUtc: number,
  ): Promise<OccupancyPoint[]> => {
    const res = await apiClient.post('/api/analytics/occupancy', {
      siteId,
      fromUtc,
      toUtc,
    });
    return normalizeOccupancy(res.data);
  },

  getDemographics: async (
    siteId: string,
    fromUtc: number,
    toUtc: number,
  ): Promise<DemographicsPoint[]> => {
    const res = await apiClient.post('/api/analytics/demographics', {
      siteId,
      fromUtc,
      toUtc,
    });
    return normalizeDemographics(res.data);
  },

  getEntryExit: async (
    siteId: string,
    fromUtc: number,
    toUtc: number,
    pageNumber = 1,
    pageSize = 10,
  ): Promise<EntryExitResponse> => {
    const res = await apiClient.post<EntryExitResponse>(
      '/api/analytics/entry-exit',
      { siteId, fromUtc, toUtc, pageNumber, pageSize },
    );
    return res.data;
  },
};
