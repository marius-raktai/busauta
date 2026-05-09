import React, { useEffect, useState, useCallback } from "react";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { Bus, MapPin, CheckCircle, Clock, SignOut, Users, Calendar, Play } from "@phosphor-icons/react";
import { Badge, STATUS_LABELS } from "../components/UI";

export default function DriverDashboard() {
  const { user, logout } = useAuth();
  const [shifts, setShifts] = useState([]);
  const [busy, setBusy] = useState(null);
  const today = new Date().toISOString().slice(0, 10);

  const load = useCallback(async () => {
    const { data } = await api.get("/shifts/my");
    setShifts(data);
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);

  const start = async (id) => {
    setBusy(id);
    await api.post(`/shifts/${id}/start`);
    await load();
    setBusy(null);
  };

  const complete = async (id) => {
    if (!window.confirm("Pažymėti pamainą kaip atliktą?")) return;
    setBusy(id);
    await api.post(`/shifts/${id}/complete`);
    await load();
    setBusy(null);
  };

  const setOccupancy = async (id, current) => {
    const v = window.prompt("Įveskite keleivių skaičių:", current);
    if (v === null) return;
    const n = parseInt(v, 10);
    if (isNaN(n) || n < 0) return;
    await api.post(`/shifts/${id}/occupancy`, { passengers: n });
    load();
  };

  const todayShifts = shifts.filter((s) => s.date === today);
  const upcoming = shifts.filter((s) => s.date > today);
  const past = shifts.filter((s) => s.date < today).slice(-5).reverse();

  return (
    <div className="min-h-screen bg-white pb-20" data-testid="driver-dashboard">
      {/* Top bar */}
      <header className="border-b border-zinc-200 px-4 py-4 sticky top-0 bg-white z-10">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bus size={24} weight="duotone" />
            <div>
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-zinc-500">Vairuotojas</p>
              <p className="font-bold text-sm leading-tight">{user?.name}</p>
            </div>
          </div>
          <button onClick={logout} className="p-2 hover:bg-zinc-100 rounded-sm" data-testid="driver-logout-btn">
            <SignOut size={20} />
          </button>
        </div>
      </header>

      <div className="max-w-2xl mx-auto p-4 space-y-6">
        {/* Today section */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <Calendar size={20} weight="duotone" />
            <h2 className="text-xl font-bold tracking-tight">Šiandien</h2>
            <span className="ml-auto text-xs font-mono text-zinc-500">{today}</span>
          </div>

          {todayShifts.length === 0 && (
            <div className="border border-zinc-200 rounded-sm p-8 text-center text-zinc-500" data-testid="no-shifts-today">
              <Calendar size={32} className="mx-auto mb-2 text-zinc-300" weight="duotone" />
              <p>Šiandien pamainų neturite</p>
            </div>
          )}

          <div className="space-y-3">
            {todayShifts.map((s) => (
              <div key={s.id} className="border-2 border-zinc-200 rounded-sm p-5 hover:border-zinc-400 transition-colors" data-testid={`shift-card-${s.id}`}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-zinc-500 mb-1">{s.route_name ? "Maršrutas" : "Pamaina"}</p>
                    <h3 className="text-2xl font-bold tracking-tight">{s.route_name || "Be maršruto"}</h3>
                    <p className="text-sm text-zinc-600 mt-1 font-mono">
                      <Clock size={12} className="inline mr-1" /> {s.start_time}–{s.end_time}
                    </p>
                  </div>
                  <Badge status={s.status}>{STATUS_LABELS[s.status]}</Badge>
                </div>

                {s.bus_plate && (
                  <div className="flex items-center gap-2 text-sm mb-2 pb-2 border-b border-zinc-100">
                    <Bus size={14} className="text-zinc-500" />
                    <span className="font-mono font-semibold">{s.bus_plate}</span>
                  </div>
                )}

                <button
                  onClick={() => setOccupancy(s.id, s.passengers)}
                  className="w-full flex items-center justify-between py-3 hover:bg-zinc-50 px-2 -mx-2 rounded-sm transition-colors"
                  data-testid={`occupancy-btn-${s.id}`}
                >
                  <span className="flex items-center gap-2 text-sm">
                    <Users size={16} weight="duotone" />
                    Keleivių skaičius
                  </span>
                  <span className="font-mono text-2xl font-bold">{s.passengers}</span>
                </button>

                {s.notes && <p className="text-sm text-zinc-600 mt-2 pt-2 border-t border-zinc-100">{s.notes}</p>}

                <div className="flex gap-2 mt-4">
                  {s.status === "scheduled" && (
                    <button
                      onClick={() => start(s.id)}
                      disabled={busy === s.id}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-sm font-bold tracking-wide flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
                      data-testid={`start-shift-btn-${s.id}`}
                    >
                      <Play size={18} weight="fill" /> Pradėti
                    </button>
                  )}
                  {s.status !== "completed" && s.status !== "cancelled" && (
                    <button
                      onClick={() => complete(s.id)}
                      disabled={busy === s.id}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-sm font-bold tracking-wide flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
                      data-testid={`complete-shift-btn-${s.id}`}
                    >
                      <CheckCircle size={18} weight="fill" /> Atlikta
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Upcoming */}
        {upcoming.length > 0 && (
          <section>
            <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-500 mb-3">Artimiausios pamainos</h2>
            <div className="space-y-2">
              {upcoming.slice(0, 5).map((s) => (
                <div key={s.id} className="border border-zinc-200 rounded-sm p-3 flex items-center gap-3" data-testid={`upcoming-shift-${s.id}`}>
                  <div className="text-center">
                    <p className="text-[10px] uppercase font-mono text-zinc-500">{new Date(s.date).toLocaleDateString("lt-LT", { month: "short" })}</p>
                    <p className="font-bold text-xl tracking-tight leading-none">{new Date(s.date).getDate()}</p>
                  </div>
                  <div className="border-l border-zinc-200 pl-3 flex-1">
                    <p className="font-semibold">{s.route_name || "Pamaina"}</p>
                    <p className="text-xs font-mono text-zinc-500">{s.start_time}–{s.end_time} · {s.bus_plate || "—"}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Past */}
        {past.length > 0 && (
          <section>
            <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-500 mb-3">Paskutinės pamainos</h2>
            <div className="space-y-2">
              {past.map((s) => (
                <div key={s.id} className="border border-zinc-100 rounded-sm p-3 flex items-center gap-3 text-zinc-600">
                  <p className="font-mono text-xs">{s.date}</p>
                  <span className="text-zinc-400">·</span>
                  <p className="text-sm flex-1 truncate">{s.route_name || "—"}</p>
                  <Badge status={s.status}>{STATUS_LABELS[s.status]}</Badge>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
