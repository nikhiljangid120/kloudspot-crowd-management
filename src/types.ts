export interface Zone {
  zoneId: string;
  name: string;
  securityLevel: 'high' | 'medium' | 'low';
}

export interface Site {
  siteId: string;
  name: string;
  timezone: string;
  country: string;
  city: string;
  zones: Zone[];
}

export interface FootfallResponse {
  siteId: string;
  fromUtc: number;
  toUtc: number;
  footfall: number;
}

export interface DwellResponse {
  siteId: string;
  fromUtc: number;
  toUtc: number;
  avgDwellMinutes: number;
  dwellRecords: number;
}

export interface OccupancyPoint {
  label: string;
  utc?: number;
  occupancy: number;
}

export interface DemographicsPoint {
  label: string;
  utc?: number;
  male: number;
  female: number;
}

export interface EntryExitRecord {
  personId: string;
  personName: string;
  zoneId: string;
  zoneName: string;
  severity: string;
  entryUtc: number;
  entryLocal: string;
  exitUtc: number | null;
  exitLocal: string | null;
  dwellMinutes: number | null;
  gender?: string;
}

export interface EntryExitResponse {
  siteId: string;
  totalRecords: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  records: EntryExitRecord[];
}

export interface SocketAlert {
  id: string;
  action?: string;
  type?: string;
  personName?: string;
  zoneName?: string;
  siteId?: string;
  severity?: 'high' | 'medium' | 'low' | string;
  timestamp: string;
  message: string;
}

export interface LiveOccupancyEvent {
  siteId?: string;
  zoneId?: string;
  zoneName?: string;
  occupancy?: number;
  count?: number;
  timestamp?: number | string;
}
