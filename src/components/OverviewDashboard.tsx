import {
  Activity,
  Bell,
  Clock,
  Footprints,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  DemographicsPoint,
  OccupancyPoint,
  SocketAlert,
} from '../types';

interface OverviewDashboardProps {
  liveOccupancy: number;
  footfall: number;
  avgDwellMinutes: number;
  occupancySeries: OccupancyPoint[];
  demographicsSeries: DemographicsPoint[];
  alerts: SocketAlert[];
  socketConnected: boolean;
}

export function OverviewDashboard({
  liveOccupancy,
  footfall,
  avgDwellMinutes,
  occupancySeries,
  demographicsSeries,
  alerts,
  socketConnected,
}: OverviewDashboardProps) {
  const totalMale = demographicsSeries.reduce((s, d) => s + d.male, 0);
  const totalFemale = demographicsSeries.reduce((s, d) => s + d.female, 0);
  const pieData = [
    { name: 'Male', value: totalMale || 52 },
    { name: 'Female', value: totalFemale || 48 },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Live Occupancy
            </span>
            <span className="p-2 rounded-xl bg-teal-500/15 text-teal-400">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <p className="text-3xl font-bold text-white mt-3">{liveOccupancy}</p>
          <p className="text-xs text-teal-400 mt-1 flex items-center gap-1.5">
            <span
              className={`w-2 h-2 rounded-full ${
                socketConnected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
              }`}
            />
            {socketConnected ? 'Streaming via Socket.IO' : 'Snapshot / Fallback'}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Today&apos;s Footfall
            </span>
            <span className="p-2 rounded-xl bg-sky-500/15 text-sky-400">
              <Footprints className="w-4 h-4" />
            </span>
          </div>
          <p className="text-3xl font-bold text-white mt-3">{footfall}</p>
          <p className="text-xs text-slate-400 mt-1">
            Total entry events in selected window
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Average Dwell Time
            </span>
            <span className="p-2 rounded-xl bg-amber-500/15 text-amber-400">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <p className="text-3xl font-bold text-white mt-3">
            {avgDwellMinutes.toFixed(1)}{' '}
            <span className="text-base font-normal text-slate-400">min</span>
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Mean visitor duration across zones
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-teal-400" />
                Overall Occupancy Timeline
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Hourly crowd density across active zones
              </p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={occupancySeries}>
                <defs>
                  <linearGradient id="occGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="occupancy"
                  stroke="#14b8a6"
                  strokeWidth={2}
                  fill="url(#occGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white mb-1">
            Demographics Share
          </h3>
          <p className="text-xs text-slate-400 mb-3">
            Male vs. Female visitor distribution
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={4}
                >
                  <Cell fill="#38bdf8" />
                  <Cell fill="#f472b6" />
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Demographics Timeline + Live Socket Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white mb-1">
            Demographics Over Time
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Hourly Male vs. Female entry counts
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={demographicsSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Legend />
                <Bar dataKey="male" name="Male" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="female" name="Female" fill="#f472b6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-400" />
              Real-Time Zone Alerts
            </h3>
            <span className="text-xs text-slate-400">
              {alerts.length} recent
            </span>
          </div>

          {alerts.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-center text-xs text-slate-500 py-10">
              Listening for Socket.IO &apos;alert&apos; events. Start the
              simulation above to stream live zone entries and exits.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {alerts.map((a) => (
                <div
                  key={a.id}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-white">{a.message}</p>
                    <p className="text-slate-400 mt-0.5">
                      {a.zoneName ? `Zone: ${a.zoneName} • ` : ''}
                      {a.timestamp}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                      a.severity === 'high'
                        ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                        : a.severity === 'medium'
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    }`}
                  >
                    {a.severity ?? 'info'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
