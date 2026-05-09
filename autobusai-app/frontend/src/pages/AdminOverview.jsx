import React, { useEffect, useState, useCallback } from "react";
import api from "../lib/api";
import { StatCard, Card, Badge } from "../components/UI";
import { STATUS_LABELS } from "../components/UI";
import { Bus, Users, MapPin, Calendar, CheckCircle, Clock, ListChecks, ChartBar, Receipt } from "@phosphor-icons/react";

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [shifts, setShifts] = useState([]);

  const load = useCallback(async () => {
    const [s, sh] = await Promise.all([
      api.get("/dashboard/stats"),
      api.get(`/shifts?date=${new Date().toISOString().slice(0, 10)}`),
    ]);
    setStats(s.data);
    setShifts(sh.data);
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);

  if (!stats) return <div className="p-8 text-zinc-500">Kraunama...</div>;

  return (
    <div className="p-8 space-y-8" data-testid="admin-overview">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-500 mb-2">Apžvalga</p>
        <h1 className="text-4xl font-bold tracking-tight">Šios dienos veikla</h1>
        <p className="text-zinc-500 mt-1">{new Date().toLocaleDateString("lt-LT", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Iš viso autobusų" value={stats.total_buses} icon={Bus} />
        <StatCard label="Aktyvūs autobusai" value={stats.active_buses} icon={Bus} accent="text-green-700" />
        <StatCard label="Vairuotojai" value={stats.total_drivers} icon={Users} />
        <StatCard label="Maršrutai" value={stats.total_routes} icon={MapPin} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Šios dienos pamainos" value={stats.today_shifts} icon={Calendar} />
        <StatCard label="Vykdoma" value={stats.in_progress} icon={Clock} accent="text-blue-700" />
        <StatCard label="Atlikta" value={stats.completed} icon={CheckCircle} accent="text-green-700" />
        <StatCard label="Vid. užimtumas" value={`${stats.avg_occupancy}%`} icon={ChartBar} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Iš viso užsakymų" value={stats.total_orders ?? 0} icon={Receipt} />
        <StatCard label="Laukia / patvirtinta" value={stats.pending_orders ?? 0} icon={Receipt} accent="text-yellow-700" />
      </div>

      <Card>
        <div className="border-b border-zinc-200 px-6 py-4 flex items-center gap-2">
          <ListChecks size={20} weight="duotone" />
          <h2 className="text-lg font-bold tracking-tight">Šios dienos pamainos</h2>
          <span className="ml-auto text-xs text-zinc-500 font-mono">{shifts.length} įrašai</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="today-shifts-table">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200">
                <th className="text-left px-6 py-3 font-semibold text-xs uppercase tracking-wider text-zinc-600">Vairuotojas</th>
                <th className="text-left px-6 py-3 font-semibold text-xs uppercase tracking-wider text-zinc-600">Maršrutas</th>
                <th className="text-left px-6 py-3 font-semibold text-xs uppercase tracking-wider text-zinc-600">Autobusas</th>
                <th className="text-left px-6 py-3 font-semibold text-xs uppercase tracking-wider text-zinc-600">Laikas</th>
                <th className="text-left px-6 py-3 font-semibold text-xs uppercase tracking-wider text-zinc-600">Keleiviai</th>
                <th className="text-left px-6 py-3 font-semibold text-xs uppercase tracking-wider text-zinc-600">Statusas</th>
              </tr>
            </thead>
            <tbody>
              {shifts.length === 0 && (
                <tr><td colSpan={6} className="text-center py-12 text-zinc-500">Šiandien pamainų nėra</td></tr>
              )}
              {shifts.map((s) => (
                <tr key={s.id} className="border-b border-zinc-100 hover:bg-zinc-50">
                  <td className="px-6 py-3 font-medium">{s.driver_name}</td>
                  <td className="px-6 py-3">{s.route_name || "—"}</td>
                  <td className="px-6 py-3 mono font-mono text-xs">{s.bus_plate || "—"}</td>
                  <td className="px-6 py-3 mono font-mono text-xs">{s.start_time}–{s.end_time}</td>
                  <td className="px-6 py-3 mono font-mono">{s.passengers}</td>
                  <td className="px-6 py-3"><Badge status={s.status}>{STATUS_LABELS[s.status]}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
