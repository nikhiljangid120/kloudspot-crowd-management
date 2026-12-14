import { Bell, Clock, Footprints, Users } from 'lucide-react';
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
    <div className="space-y-5">
      {/* Minimal KPI Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Live Occupancy</span>
            <Users className="w-4 h-4 text-teal-600" />
          </div>
          <p className="text-3xl font-bold font-mono text-zinc-950 mt-2">
            {liveOccupancy}
          </p>
          <p className="text-[11px] text-zinc-500 mt-1.5 flex items-center gap-1.5">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                socketConnected ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-400'
              }`}
            />
            {socketConnected ? 'Socket.IO live stream' : 'Snapshot view'}
          </p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Today&apos;s Footfall</span>
            <Footprints className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-3xl font-bold font-mono text-zinc-950 mt-2">
            {footfall}
          </p>
          <p className="text-[11px] text-zinc-500 mt-1.5">
            Total entry events in selected window
          </p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Average Dwell Time</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-3xl font-bold font-mono text-zinc-950 mt-2">
            {avgDwellMinutes.toFixed(1)}
            <span className="text-sm font-sans font-normal text-zinc-500 ml-1">
              min
            </span>
          </p>
          <p className="text-[11px] text-zinc-500 mt-1.5">
            Mean visitor duration across zones
          </p>
        </div>
      </div>

      {/* Primary Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-white border border-zinc-200 rounded-xl p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-zinc-950">
              Overall Occupancy Timeline
            </h3>
            <p className="text-xs text-zinc-500">
              Hourly crowd density across active zones
            </p>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={occupancySeries}>
                <defs>
                  <linearGradient id="occGradLight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
                <XAxis dataKey="label" stroke="#71717a" fontSize={11} />
                <YAxis stroke="#71717a" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e4e4e7',
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="occupancy"
                  stroke="#0d9488"
                  strokeWidth={2}
                  fill="url(#occGradLight)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-zinc-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-zinc-950">
            Demographics Share
          </h3>
          <p className="text-xs text-zinc-500 mb-3">
            Male vs. Female distribution
          </p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  <Cell fill="#0284c7" />
                  <Cell fill="#db2777" />
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e4e4e7',
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Demographics Timeline + Real-Time Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-zinc-950">
            Demographics Over Time
          </h3>
          <p className="text-xs text-zinc-500 mb-4">
            Hourly Male vs. Female entry counts
          </p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={demographicsSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
                <XAxis dataKey="label" stroke="#71717a" fontSize={11} />
                <YAxis stroke="#71717a" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e4e4e7',
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Legend />
                <Bar dataKey="male" name="Male" fill="#0284c7" radius={[4, 4, 0, 0]} />
                <Bar dataKey="female" name="Female" fill="#db2777" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-zinc-950 flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-amber-600" />
              Real-Time Zone Alerts
            </h3>
            <span className="text-[11px] font-mono text-zinc-500">
              {alerts.length} events
            </span>
          </div>

          {alerts.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-center text-xs text-zinc-400 py-10">
              Listening for Socket.IO &apos;alert&apos; events. Click Start Sim
              to stream live entries.
            </div>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {alerts.map((a) => (
                <div
                  key={a.id}
                  className="p-2.5 rounded-lg bg-zinc-50 border border-zinc-200 flex items-start justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-medium text-zinc-900">{a.message}</p>
                    <p className="text-zinc-500 mt-0.5 text-[11px]">
                      {a.zoneName ? `${a.zoneName} · ` : ''}
                      {a.timestamp}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                      a.severity === 'high'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : a.severity === 'medium'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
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
