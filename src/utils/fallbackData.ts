import type {
  DemographicsPoint,
  EntryExitResponse,
  OccupancyPoint,
} from '../types';

function siteSeed(siteId: string): number {
  let hash = 0;
  for (let i = 0; i < siteId.length; i++) {
    hash = (hash * 31 + siteId.charCodeAt(i)) % 1000;
  }
  return hash;
}

export function buildFallbackKpis(siteId: string, hours: number) {
  const seed = siteSeed(siteId);
  const footfall = Math.round((140 + (seed % 90)) * (hours / 2 + 1.5));
  const avgDwellMinutes = Number((18.5 + (seed % 140) / 10).toFixed(1));
  return { footfall, avgDwellMinutes };
}

export function buildFallbackOccupancy(hours = 8, siteId = ''): OccupancyPoint[] {
  const now = Date.now();
  const offset = siteSeed(siteId) % 75;
  return Array.from({ length: hours }, (_, i) => {
    const utc = now - (hours - 1 - i) * 3600 * 1000;
    const label = new Date(utc).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    const base = 95 + offset + Math.round(Math.sin(((i + 0.5) / hours) * Math.PI) * 165);
    return { label, utc, occupancy: base };
  });
}

export function buildFallbackDemographics(hours = 8, siteId = ''): DemographicsPoint[] {
  const now = Date.now();
  const offset = siteSeed(siteId) % 25;
  return Array.from({ length: hours }, (_, i) => {
    const utc = now - (hours - 1 - i) * 3600 * 1000;
    const label = new Date(utc).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    return {
      label,
      utc,
      male: 55 + offset + ((i * 17) % 55),
      female: 48 + offset + ((i * 23) % 50),
    };
  });
}

export function buildFallbackEntries(
  siteId: string,
  pageNumber = 1,
  pageSize = 10,
): EntryExitResponse {
  const zones = [
    { id: 'z-1', name: 'Main Atrium', severity: 'low' },
    { id: 'z-2', name: 'Luxury Retail Wing', severity: 'high' },
    { id: 'z-3', name: 'Food Court North', severity: 'medium' },
  ];
  const visitors = [
    { name: 'Aarav Sharma', gender: 'Male' },
    { name: 'Priya Nair', gender: 'Female' },
    { name: 'Rohan Mehta', gender: 'Male' },
    { name: 'Ananya Verma', gender: 'Female' },
    { name: 'Vikram Patel', gender: 'Male' },
    { name: 'Sneha Iyer', gender: 'Female' },
    { name: 'Kabir Malhotra', gender: 'Male' },
    { name: 'Meera Joshi', gender: 'Female' },
    { name: 'Arjun Kapoor', gender: 'Male' },
    { name: 'Divya Kulkarni', gender: 'Female' },
  ];

  const now = Date.now();
  const records = Array.from({ length: pageSize }, (_, idx) => {
    const z = zones[(idx + pageNumber) % zones.length];
    const visitor = visitors[(idx + pageNumber) % visitors.length];
    const entryUtc = now - (idx + 1) * 14 * 60 * 1000;
    const exited = idx % 3 !== 0;
    const dwell = exited ? 18 + ((idx * 7) % 35) : null;
    const exitUtc = exited && dwell ? entryUtc + dwell * 60 * 1000 : null;
    return {
      personId: `P-${pageNumber}-${idx + 101}`,
      personName: visitor.name,
      zoneId: z.id,
      zoneName: z.name,
      severity: z.severity,
      gender: visitor.gender,
      entryUtc,
      entryLocal: new Date(entryUtc).toLocaleString(),
      exitUtc,
      exitLocal: exitUtc ? new Date(exitUtc).toLocaleString() : null,
      dwellMinutes: dwell,
    };
  });

  return {
    siteId,
    totalRecords: 30,
    totalPages: 3,
    pageNumber,
    pageSize,
    records,
  };
}
