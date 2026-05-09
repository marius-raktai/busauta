import React, { useEffect, useState, useCallback } from "react";
import api from "../lib/api";
import { Card, Badge, STATUS_LABELS } from "../components/UI";
import { Bus, MapPin, Users, CheckCircle, Clock, ChartBar, Pulse, Calendar } from "@phosphor-icons/react";

export default function DispatcherDashboard() {
  const [stats, setStats] = useState(null);
  const [shifts, setShifts] = useState([]);
  const [buses, setBuses] = useState([]);
  const [updateFlash, setUpdateFlash] = useState({});
  const today = new Date().toISOString().slice(0, 10);

  const load = useCallback(async () => {
    const [s, sh, b] = await Promise.all([
      api.get("/dashboard/stats"),
      api.get(`/shifts?date=${today}`),
      api.get("/buses"),
    ]);
    setStats(s.data);
    setShifts((prev) => {
      const flashes = {};
      sh.data.forEach((ns) => {
        const old = prev.find((p) => p.id === ns.id);
        if (old && old.passengers !== ns.passengers) flashes[ns.id] = true;
      });
      if (Object.keys(flashes).length) {
        setUpdateFlash(flashes);
        setTimeout(() => setUpdateFlash({}), 1000);
      }
      return sh.data;
    });
    setBuses(b.data);
  }, [today]);

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);

  if (!stats) return <div className="p-8 text-zinc-500">Kraunama...</div>;

  const inProgress = shifts.filter((s) => s.status === "in_progress");
  const scheduled = shifts.filter((s) => s.status === "scheduled");
  const completed = shifts.filter((s) => s.status === "completed");

  return (
    <div className="p-8 space-y-6" data-testid="dispatcher-dashboard">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-500 mb-2 flex items-center gap-2">
            <Pulse size={12} className="text-green-600 animate-pulse" weight="fill" />
            Realiu laiku · {new Date().toLocaleTimeString("lt-LT")}
          </p>
          <h1 className="text-4xl font-bold tracking-tight">Dispečerinė</h1>
        </div>
      </div>

      {/* KPI Hero */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-0 border border-zinc-200 rounded-sm overflow-hidden">
        <KPI label="Vykdoma" value={stats.in_progress} icon={Clock} color="text-blue-700" />
        <KPI label="Suplanuota" value={stats.scheduled} icon={Calendar} />
        <KPI label="Atlikta" value={stats.completed} icon={CheckCircle} color="text-green-700" />
        <KPI label="Aktyvūs autobusai" value={`${stats.active_buses}/${stats.total_buses}`} icon={Bus} />
        <KPI label="Vid. užimtumas" value={`${stats.avg_occupancy}%`} icon={ChartBar} />
      </div>

      {/* Live grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <div className="border-b border-zinc-200 px-5 py-3 flex items-center gap-2">
            <Pulse size={18} weight="duotone" className="text-blue-600" />
            <h2 className="text-base font-bold tracking-tight">Vykdomos pamainos</h2>
            <span className="ml-auto font-mono text-xs text-zinc-500">{inProgress.length}</span>
          </div>
          <div className="divide-y divide-zinc-100" data-testid="in-progress-list">
            {inProgress.length === 0 && <p className="p-6 text-center text-zinc-500 text-sm">Šiuo metu nėra vykdomų pamainų</p>}
            {inProgress.map((s) => {
              const bus = buses.find((b) => b.id === s.bus_id);
              const cap = bus?.capacity || 0;
              const occPct = cap > 0 ? Math.round((s.passengers / cap) * 100) : 0;
              const occColor = occPct > 80 ? "bg-red-500" : occPct > 50 ? "bg-yellow-500" : "bg-green-500";
              return (
                <div key={s.id} className={`p-4 ${updateFlash[s.id] ? "flash-update" : ""}`} data-testid={`live-shift-${s.id}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-bold">{s.route_name || "Be maršruto"}</p>
                      <p className="text-xs text-zinc-500 font-mono">{s.driver_name} · {s.bus_plate || "—"}</p>
                    </div>
                    <span className="font-mono text-xs">{s.start_time}–{s.end_time}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-3">
                    <Users size={14} className="text-zinc-500" />
                    <div className="flex-1 h-2 bg-zinc-100 rounded-sm overflow-hidden">
                      <div className={`h-full ${occColor} transition-all`} style={{ width: `${Math.min(occPct, 100)}%` }} />
                    </div>
                    <span className="font-mono text-sm font-bold tabular-nums">{s.passengers}/{cap || "?"}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <div className="border-b border-zinc-200 px-5 py-3 flex items-center gap-2">
            <Calendar size={18} weight="duotone" />
            <h2 className="text-base font-bold tracking-tight">Suplanuota šiandien</h2>
            <span className="ml-auto font-mono text-xs text-zinc-500">{scheduled.length}</span>
          </div>
          <div className="divide-y divide-zinc-100" data-testid="scheduled-list">
            {scheduled.length === 0 && <p className="p-6 text-center text-zinc-500 text-sm">Visos pamainos pradėtos</p>}
            {scheduled.map((s) => (
              <div key={s.id} className="p-4 flex items-center gap-3">
                <div className="text-center w-14">
                  <p className="font-mono text-xs text-zinc-500">{s.start_time}</p>
                  <p className="text-[10px] text-zinc-400">{s.end_time}</p>
                </div>
                <div className="border-l border-zinc-200 pl-3 flex-1">
                  <p className="font-semibold text-sm">{s.route_name || "Be maršruto"}</p>
                  <p className="text-xs text-zinc-500">{s.driver_name}</p>
                </div>
                <span className="font-mono text-xs text-zinc-500">{s.bus_plate || "—"}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Buses status */}
      <Card>
        <div className="border-b border-zinc-200 px-5 py-3 flex items-center gap-2">
          <Bus size={18} weight="duotone" />
          <h2 className="text-base font-bold tracking-tight">Autoparko būklė</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-0 divide-x divide-zinc-100">
          {buses.map((b) => (
            <div key={b.id} className="p-4 hover:bg-zinc-50 transition-colors" data-testid={`bus-status-${b.id}`}>
              <p className="font-mono font-bold text-sm">{b.plate_number}</p>
              <p className="text-xs text-zinc-500 truncate">{b.model}</p>
              <div className="mt-2"><Badge status={b.status}>{STATUS_LABELS[b.status]}</Badge></div>
            </div>
          ))}
          {buses.length === 0 && <p className="p-6 text-zinc-500 col-span-full text-center text-sm">Autobusų nėra</p>}
        </div>
      </Card>
    </div>
  );
}

function KPI({ label, value, icon: Icon, color = "text-zinc-950" }) {
  return (
    <div className="p-5 border-r border-zinc-200 last:border-r-0 hover:bg-zinc-50 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs uppercase tracking-[0.15em] font-semibold text-zinc-500">{label}</p>
        {Icon && <Icon size={16} weight="duotone" className="text-zinc-400" />}
      </div>
      <p className={`text-3xl font-bold tracking-tight ${color}`}>{value}</p>
    </div>
  );
}
