import React, { useEffect, useState } from "react";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { Card, Badge, STATUS_LABELS } from "../components/UI";
import { Calendar, Airplane, Printer, Funnel, ArrowsClockwise } from "@phosphor-icons/react";

export default function DailyLogPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [orders, setOrders] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [search, setSearch] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);

  const load = async () => {
    const [o, s] = await Promise.all([
      api.get("/orders", { params: { date_from: date, date_to: date } }),
      api.get("/shifts", { params: { date } }),
    ]);
    setOrders(o.data);
    setShifts(s.data);
  };

  useEffect(() => {
    load();
    if (!autoRefresh) return;
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
    // eslint-disable-next-line
  }, [date, autoRefresh]);

  // Combine orders + shifts into one timeline
  const rows = [
    ...orders.map((o) => ({
      kind: "order",
      id: o.id,
      date: o.pickup_date,
      driver_name: o.driver_name,
      bus_plate: o.bus_plate,
      pickup_time: o.pickup_time,
      delivery_time: o.delivery_time,
      pickup_location: o.pickup_location,
      delivery_location: o.delivery_location,
      seats: o.seats,
      customer_name: o.customer?.name,
      notes: o.notes,
      status: o.status,
      is_airport: o.is_airport,
      price: o.price,
    })),
    ...shifts.map((s) => ({
      kind: "shift",
      id: s.id,
      date: s.date,
      driver_name: s.driver_name,
      bus_plate: s.bus_plate,
      pickup_time: s.start_time,
      delivery_time: s.end_time,
      pickup_location: s.route_name || "—",
      delivery_location: "",
      seats: s.passengers,
      customer_name: "Pamaina (grafikas)",
      notes: s.notes,
      status: s.status,
      is_airport: false,
      price: null,
    })),
  ].sort((a, b) => (a.pickup_time || "99:99").localeCompare(b.pickup_time || "99:99"));

  const filtered = search
    ? rows.filter((r) => {
        const t = `${r.driver_name || ""} ${r.bus_plate || ""} ${r.pickup_location || ""} ${r.delivery_location || ""} ${r.customer_name || ""} ${r.notes || ""}`.toLowerCase();
        return t.includes(search.toLowerCase());
      })
    : rows;

  const goPrev = () => {
    const d = new Date(date);
    d.setDate(d.getDate() - 1);
    setDate(d.toISOString().slice(0, 10));
  };
  const goNext = () => {
    const d = new Date(date);
    d.setDate(d.getDate() + 1);
    setDate(d.toISOString().slice(0, 10));
  };
  const goToday = () => setDate(new Date().toISOString().slice(0, 10));

  return (
    <div className="p-8 space-y-6" data-testid="daily-log-page">
      <div className="flex items-end justify-between flex-wrap gap-3 print:hidden">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-500 mb-2 flex items-center gap-2">
            <Calendar size={12} weight="duotone" /> Dienos žurnalas
          </p>
          <h1 className="text-4xl font-bold tracking-tight">
            {new Date(date).toLocaleDateString("lt-LT", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </h1>
        </div>
        <div className="flex items-end gap-2">
          <button onClick={goPrev} className="px-3 py-2 border border-zinc-300 hover:bg-zinc-100 rounded-sm text-sm font-mono" data-testid="prev-day-btn">‹</button>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="px-3 py-2 border border-zinc-300 rounded-sm font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-600" data-testid="log-date-input" />
          <button onClick={goNext} className="px-3 py-2 border border-zinc-300 hover:bg-zinc-100 rounded-sm text-sm font-mono" data-testid="next-day-btn">›</button>
          <button onClick={goToday} className="px-3 py-2 border border-zinc-300 hover:bg-zinc-100 rounded-sm text-sm" data-testid="today-btn">Šiandien</button>
          <button onClick={() => window.print()} className="px-3 py-2 border border-zinc-300 hover:bg-zinc-100 rounded-sm text-sm flex items-center gap-1.5" data-testid="print-btn">
            <Printer size={14} /> Spausdinti
          </button>
        </div>
      </div>

      <Card className="p-3 print:hidden">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-zinc-700">
            <Funnel size={14} weight="duotone" /> Paieška
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Vairuotojas, auto, vieta, klientas..."
            className="flex-1 min-w-[280px] px-3 py-2 border border-zinc-300 rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            data-testid="log-search-input"
          />
          <label className="flex items-center gap-2 text-sm text-zinc-700 cursor-pointer">
            <input type="checkbox" checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} className="w-4 h-4" />
            <ArrowsClockwise size={14} weight={autoRefresh ? "fill" : "regular"} className={autoRefresh ? "text-green-600" : "text-zinc-400"} />
            Auto-atnaujinti
          </label>
          <span className="text-xs font-mono text-zinc-500">{filtered.length} įrašai</span>
        </div>
      </Card>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="daily-log-table">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase tracking-wider text-zinc-600">
                <th className="text-left px-3 py-3 font-semibold">Data</th>
                <th className="text-left px-3 py-3 font-semibold">Vairuotojas</th>
                <th className="text-left px-3 py-3 font-semibold">Auto Nr.</th>
                <th className="text-left px-3 py-3 font-semibold">Paėmimo laikas</th>
                <th className="text-left px-3 py-3 font-semibold">Pristatymo laikas</th>
                <th className="text-left px-3 py-3 font-semibold">Vietų</th>
                <th className="text-left px-3 py-3 font-semibold">Iš</th>
                <th className="text-left px-3 py-3 font-semibold">Į</th>
                <th className="text-left px-3 py-3 font-semibold">Klientas</th>
                <th className="text-left px-3 py-3 font-semibold">Papildoma info</th>
                {isAdmin && <th className="text-right px-3 py-3 font-semibold">Kaina</th>}
                <th className="text-left px-3 py-3 font-semibold">Statusas</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 12 : 11} className="text-center py-12 text-zinc-500">Šios dienos įrašų nėra</td>
                </tr>
              )}
              {filtered.map((r) => (
                <tr key={`${r.kind}-${r.id}`} className={`border-b border-zinc-100 hover:bg-zinc-50 ${r.kind === "shift" ? "bg-blue-50/30" : ""}`} data-testid={`log-row-${r.id}`}>
                  <td className="px-3 py-2.5 font-mono text-xs whitespace-nowrap">{r.date}</td>
                  <td className="px-3 py-2.5 font-medium whitespace-nowrap">{r.driver_name || "—"}</td>
                  <td className="px-3 py-2.5 font-mono font-bold text-xs whitespace-nowrap">{r.bus_plate || "—"}</td>
                  <td className="px-3 py-2.5 font-mono text-xs whitespace-nowrap">{r.pickup_time || "—"}</td>
                  <td className="px-3 py-2.5 font-mono text-xs whitespace-nowrap">{r.delivery_time || "—"}</td>
                  <td className="px-3 py-2.5 font-mono">{r.seats ?? "—"}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-1">
                      {r.is_airport && <Airplane size={12} weight="duotone" className="text-blue-600" />}
                      <span className="truncate max-w-[140px]">{r.pickup_location || "—"}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 truncate max-w-[140px]">{r.delivery_location || "—"}</td>
                  <td className="px-3 py-2.5 truncate max-w-[140px] text-zinc-600">{r.customer_name || "—"}</td>
                  <td className="px-3 py-2.5 text-xs text-zinc-600 max-w-[200px] truncate">{r.notes || "—"}</td>
                  {isAdmin && <td className="px-3 py-2.5 text-right font-mono font-semibold">{r.price != null ? `€${r.price.toFixed(2)}` : "—"}</td>}
                  <td className="px-3 py-2.5"><Badge status={r.status}>{STATUS_LABELS[r.status] || r.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t border-zinc-200 px-4 py-2 flex items-center gap-4 text-xs text-zinc-500 print:hidden">
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-blue-50 border border-blue-200 inline-block"></span> Pamaina (grafikas)</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-white border border-zinc-200 inline-block"></span> Užsakymas</span>
        </div>
      </Card>

      <style>{`
        @media print {
          body { background: white; }
          aside, .print\\:hidden { display: none !important; }
          main { padding: 0 !important; }
        }
      `}</style>
    </div>
  );
}
