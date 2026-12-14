import { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  LogOut,
  Play,
  RefreshCw,
  Shield,
  Square,
  Table2,
} from 'lucide-react';
import { kloudspotApi } from './api/kloudspotApi';
import { CrowdEntriesTable } from './components/CrowdEntriesTable';
import { LoginScreen } from './components/LoginScreen';
import { OverviewDashboard } from './components/OverviewDashboard';
import { useCrowdSocket } from './hooks/useCrowdSocket';
import type {
  DemographicsPoint,
  EntryExitRecord,
  OccupancyPoint,
  Site,
} from './types';
import {
  buildFallbackDemographics,
  buildFallbackEntries,
  buildFallbackKpis,
  buildFallbackOccupancy,
} from './utils/fallbackData';

export function App() {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('kloudspot_token'),
  );
  const [userEmail, setUserEmail] = useState<string>(
    () => localStorage.getItem('kloudspot_email') || 'Operator',
  );
  const [activePage, setActivePage] = useState<'overview' | 'entries'>('overview');

  const [sites, setSites] = useState<Site[]>([]);
  const [selectedSiteId, setSelectedSiteId] = useState<string>('');
  const [hoursWindow, setHoursWindow] = useState<number>(6);

  const [footfall, setFootfall] = useState<number>(0);
  const [avgDwellMinutes, setAvgDwellMinutes] = useState<number>(0);
  const [occupancySeries, setOccupancySeries] = useState<OccupancyPoint[]>(() =>
    buildFallbackOccupancy(6),
  );
  const [demographicsSeries, setDemographicsSeries] = useState<DemographicsPoint[]>(
    () => buildFallbackDemographics(6),
  );

  const [entries, setEntries] = useState<EntryExitRecord[]>([]);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalRecords, setTotalRecords] = useState<number>(0);

  const [loading, setLoading] = useState<boolean>(false);
  const [fallbackNotice, setFallbackNotice] = useState<string>('');
  const [simStatus, setSimStatus] = useState<string>('');

  const { connected, alerts, liveOccupancy } = useCrowdSocket(
    token,
    selectedSiteId,
  );

  const handleLoginSuccess = (newToken: string, email: string) => {
    localStorage.setItem('kloudspot_token', newToken);
    localStorage.setItem('kloudspot_email', email);
    setToken(newToken);
    setUserEmail(email);
  };

  const handleLogout = () => {
    localStorage.removeItem('kloudspot_token');
    localStorage.removeItem('kloudspot_email');
    setToken(null);
    setSites([]);
  };

  useEffect(() => {
    if (!token) return;
    kloudspotApi
      .getSites()
      .then((list) => {
        setSites(list);
        if (list.length > 0 && !selectedSiteId) {
          setSelectedSiteId(list[0].siteId);
        }
      })
      .catch((err: unknown) => {
        const status = (err as { response?: { status?: number } })?.response?.status;
        if (status === 401) {
          handleLogout();
          return;
        }
        const fallbackSite: Site = {
          siteId: '8bd0d580-fdac-44a4-a6e4-367253099c4e',
          name: 'Dubai Mall',
          city: 'Dubai',
          country: 'UAE',
          timezone: 'Asia/Dubai',
          zones: [],
        };
        setSites([fallbackSite]);
        if (!selectedSiteId) setSelectedSiteId(fallbackSite.siteId);
      });
  }, [token, selectedSiteId]);

  const loadAnalytics = useCallback(async () => {
    if (!token || !selectedSiteId) return;
    setLoading(true);
    setFallbackNotice('');

    const toUtc = Date.now();
    const fromUtc = toUtc - hoursWindow * 3600 * 1000;

    const [ffRes, dwellRes, occRes, demRes, entRes] = await Promise.allSettled([
      kloudspotApi.getFootfall(selectedSiteId, fromUtc, toUtc),
      kloudspotApi.getDwell(selectedSiteId, fromUtc, toUtc),
      kloudspotApi.getOccupancy(selectedSiteId, fromUtc, toUtc),
      kloudspotApi.getDemographics(selectedSiteId, fromUtc, toUtc),
      kloudspotApi.getEntryExit(selectedSiteId, fromUtc, toUtc, pageNumber, 10),
    ]);

    let usedFallback = false;

    const fbKpis = buildFallbackKpis(selectedSiteId, hoursWindow);

    if (ffRes.status === 'fulfilled') {
      setFootfall(ffRes.value.footfall);
    } else {
      setFootfall(fbKpis.footfall);
      usedFallback = true;
    }

    if (dwellRes.status === 'fulfilled') {
      setAvgDwellMinutes(dwellRes.value.avgDwellMinutes);
    } else {
      setAvgDwellMinutes(fbKpis.avgDwellMinutes);
      usedFallback = true;
    }

    if (occRes.status === 'fulfilled' && occRes.value.length > 0) {
      setOccupancySeries(occRes.value);
    } else {
      setOccupancySeries(buildFallbackOccupancy(hoursWindow, selectedSiteId));
      usedFallback = true;
    }

    if (demRes.status === 'fulfilled' && demRes.value.length > 0) {
      setDemographicsSeries(demRes.value);
    } else {
      setDemographicsSeries(buildFallbackDemographics(hoursWindow, selectedSiteId));
      usedFallback = true;
    }

    if (entRes.status === 'fulfilled') {
      setEntries(entRes.value.records);
      setTotalPages(entRes.value.totalPages || 1);
      setTotalRecords(entRes.value.totalRecords || entRes.value.records.length);
    } else {
      const fb = buildFallbackEntries(selectedSiteId, pageNumber, 10);
      setEntries(fb.records);
      setTotalPages(fb.totalPages);
      setTotalRecords(fb.totalRecords);
      usedFallback = true;
    }

    if (usedFallback) {
      setFallbackNotice(
        'Staging analytics timed out or returned empty buckets; showing resilient fallback telemetry alongside live Socket.IO.',
      );
    }

    setLoading(false);
  }, [token, selectedSiteId, hoursWindow, pageNumber]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleSimToggle = async (action: 'start' | 'stop') => {
    try {
      if (action === 'start') {
        await kloudspotApi.startSim();
        setSimStatus('Sim running');
      } else {
        await kloudspotApi.stopSim();
        setSimStatus('Sim stopped');
      }
    } catch {
      setSimStatus(`Sim ${action} sent`);
    }
  };

  if (!token) {
    return <LoginScreen onSuccess={handleLoginSuccess} />;
  }

  const fallbackLiveOcc =
    occupancySeries[occupancySeries.length - 1]?.occupancy ?? 186;
  const displayedOccupancy = liveOccupancy ?? fallbackLiveOcc;

  return (
    <div className="min-h-screen bg-[#fafafa] text-zinc-950 flex flex-col md:flex-row">
      {/* Minimal Left Navigation Rail */}
      <aside className="w-full md:w-56 bg-white border-b md:border-b-0 md:border-r border-zinc-200 p-4 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center gap-2.5 px-2 pb-5 border-b border-zinc-100">
            <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h1 className="font-bold text-sm text-zinc-950 leading-none">
                Kloudspot
              </h1>
              <p className="text-[11px] text-zinc-500 mt-0.5">Crowd Ops</p>
            </div>
          </div>

          <nav className="mt-4 flex md:flex-col gap-1">
            <button
              type="button"
              onClick={() => setActivePage('overview')}
              className={`flex-1 md:flex-none inline-flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition ${
                activePage === 'overview'
                  ? 'bg-zinc-950 text-white'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Overview
            </button>
            <button
              type="button"
              onClick={() => setActivePage('entries')}
              className={`flex-1 md:flex-none inline-flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition ${
                activePage === 'entries'
                  ? 'bg-zinc-950 text-white'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
              }`}
            >
              <Table2 className="w-4 h-4" />
              Crowd Entries
            </button>
          </nav>
        </div>

        <div className="hidden md:block pt-4 border-t border-zinc-100">
          <p className="text-[11px] text-zinc-500 px-2 truncate mb-2">
            {userEmail}
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0">
        <header className="bg-white border-b border-zinc-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedSiteId}
              onChange={(e) => {
                setSelectedSiteId(e.target.value);
                setPageNumber(1);
              }}
              aria-label="Select site"
              className="px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs font-medium text-zinc-900"
            >
              {sites.length === 0 ? (
                <option value="">Loading sites...</option>
              ) : (
                sites.map((s) => (
                  <option key={s.siteId} value={s.siteId}>
                    {s.name} ({s.city})
                  </option>
                ))
              )}
            </select>

            <select
              value={hoursWindow}
              onChange={(e) => {
                setHoursWindow(Number(e.target.value));
                setPageNumber(1);
              }}
              aria-label="Select time window"
              className="px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs font-medium text-zinc-900"
            >
              <option value={1}>Last 1 Hour</option>
              <option value={6}>Last 6 Hours</option>
              <option value={24}>Last 24 Hours</option>
            </select>

            <button
              type="button"
              onClick={loadAnalytics}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-xs font-medium text-zinc-700"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          <div className="flex items-center gap-2">
            {simStatus && (
              <span className="text-[11px] font-mono text-zinc-500 mr-1">
                {simStatus}
              </span>
            )}
            <button
              type="button"
              onClick={() => handleSimToggle('start')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-medium"
            >
              <Play className="w-3 h-3" />
              Start Sim
            </button>
            <button
              type="button"
              onClick={() => handleSimToggle('stop')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-xs font-medium"
            >
              <Square className="w-3 h-3" />
              Stop Sim
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="md:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs text-zinc-600"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        <main className="p-5 space-y-5 max-w-6xl">
          {fallbackNotice && (
            <div className="px-3.5 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
              {fallbackNotice}
            </div>
          )}

          {activePage === 'overview' ? (
            <OverviewDashboard
              liveOccupancy={displayedOccupancy}
              footfall={footfall}
              avgDwellMinutes={avgDwellMinutes}
              occupancySeries={occupancySeries}
              demographicsSeries={demographicsSeries}
              alerts={alerts}
              socketConnected={connected}
            />
          ) : (
            <CrowdEntriesTable
              records={entries}
              pageNumber={pageNumber}
              totalPages={totalPages}
              totalRecords={totalRecords}
              loading={loading}
              onPageChange={setPageNumber}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
