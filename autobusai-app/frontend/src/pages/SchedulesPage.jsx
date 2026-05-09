import React, { useEffect, useState } from "react";
import api from "../lib/api";
import { Card, Button, Input, Select, Modal, Badge, STATUS_LABELS } from "../components/UI";
import { Plus, Trash, Calendar as CalendarIcon, CheckCircle } from "@phosphor-icons/react";

export default function SchedulesPage({ canEdit = true }) {
  const [shifts, setShifts] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ driver_id: "", bus_id: "", route_id: "", date: "", start_time: "08:00", end_time: "16:00", notes: "" });

  const load = async () => {
    const { data } = await api.get(`/shifts?date=${date}`);
    setShifts(data);
  };

  const loadResources = async () => {
    const [d, b, r] = await Promise.all([
      api.get("/users/drivers"),
      api.get("/buses"),
      api.get("/routes"),
    ]);
    setDrivers(d.data);
    setBuses(b.data);
    setRoutes(r.data);
  };

  useEffect(() => { loadResources(); }, []);
  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [date]);

  const openNew = () => {
    setForm({ driver_id: drivers[0]?.id || "", bus_id: "", route_id: "", date, start_time: "08:00", end_time: "16:00", notes: "" });
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    await api.post("/shifts", form);
    setOpen(false);
    load();
  };

  const remove = async (id) => {
    if (!window.confirm("Ištrinti pamainą?")) return;
    await api.delete(`/shifts/${id}`);
    load();
  };

  const updateStatus = async (id, status) => {
    await api.put(`/shifts/${id}`, { status });
    load();
  };

  return (
    <div className="p-8 space-y-6" data-testid="schedules-page">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-500 mb-2">Planavimas</p>
          <h1 className="text-4xl font-bold tracking-tight">Grafikai</h1>
        </div>
        <div className="flex items-end gap-3">
          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-700 mb-1.5">Data</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="px-3 py-2 border border-zinc-300 rounded-sm font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-600" data-testid="schedule-date-input" />
          </div>
          {canEdit && <Button onClick={openNew} data-testid="add-shift-btn"><Plus size={16} weight="bold" /> Nauja pamaina</Button>}
        </div>
      </div>

      <Card>
        <div className="border-b border-zinc-200 px-6 py-4 flex items-center gap-2">
          <CalendarIcon size={18} weight="duotone" />
          <h2 className="text-base font-semibold">{new Date(date).toLocaleDateString("lt-LT", { weekday: "long", day: "numeric", month: "long" })}</h2>
          <span className="ml-auto text-xs font-mono text-zinc-500">{shifts.length} pamainos</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="schedules-table">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200">
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider font-semibold text-zinc-600">Laikas</th>
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider font-semibold text-zinc-600">Vairuotojas</th>
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider font-semibold text-zinc-600">Maršrutas</th>
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider font-semibold text-zinc-600">Autobusas</th>
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider font-semibold text-zinc-600">Keleiviai</th>
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider font-semibold text-zinc-600">Statusas</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {shifts.length === 0 && <tr><td colSpan={7} className="text-center py-12 text-zinc-500">Pamainų nėra šiai dienai</td></tr>}
              {shifts.map((s) => (
                <tr key={s.id} className="border-b border-zinc-100 hover:bg-zinc-50">
                  <td className="px-4 py-3 font-mono text-xs">{s.start_time}–{s.end_time}</td>
                  <td className="px-4 py-3 font-medium">{s.driver_name}</td>
                  <td className="px-4 py-3">{s.route_name || "—"}</td>
                  <td className="px-4 py-3 font-mono text-xs">{s.bus_plate || "—"}</td>
                  <td className="px-4 py-3 font-mono">{s.passengers}</td>
                  <td className="px-4 py-3">
                    {canEdit ? (
                      <select value={s.status} onChange={(e) => updateStatus(s.id, e.target.value)} className="text-xs px-2 py-1 border border-zinc-300 rounded-sm bg-white" data-testid={`shift-status-${s.id}`}>
                        <option value="scheduled">Suplanuota</option>
                        <option value="in_progress">Vykdoma</option>
                        <option value="completed">Atlikta</option>
                        <option value="cancelled">Atšaukta</option>
                      </select>
                    ) : <Badge status={s.status}>{STATUS_LABELS[s.status]}</Badge>}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {canEdit && <button onClick={() => remove(s.id)} className="p-1.5 hover:bg-red-100 text-red-600 rounded-sm" data-testid={`delete-shift-${s.id}`}><Trash size={14} /></button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Nauja pamaina">
        <form onSubmit={submit} className="space-y-4" data-testid="shift-form">
          <Select label="Vairuotojas" required value={form.driver_id} onChange={(e) => setForm({ ...form, driver_id: e.target.value })} data-testid="shift-driver-select">
            <option value="">— Pasirinkti —</option>
            {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Select label="Maršrutas" value={form.route_id} onChange={(e) => setForm({ ...form, route_id: e.target.value })} data-testid="shift-route-select">
              <option value="">— Nepriskirta —</option>
              {routes.map((r) => <option key={r.id} value={r.id}>{r.code} · {r.name}</option>)}
            </Select>
            <Select label="Autobusas" value={form.bus_id} onChange={(e) => setForm({ ...form, bus_id: e.target.value })} data-testid="shift-bus-select">
              <option value="">— Nepriskirtas —</option>
              {buses.map((b) => <option key={b.id} value={b.id}>{b.plate_number} · {b.model}</option>)}
            </Select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Data" type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} data-testid="shift-date-input" />
            <Input label="Pradžia" type="time" required value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} data-testid="shift-start-input" />
            <Input label="Pabaiga" type="time" required value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} data-testid="shift-end-input" />
          </div>
          <Input label="Pastabos" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <div className="flex gap-2 pt-2">
            <Button type="submit" data-testid="shift-submit-btn">Išsaugoti</Button>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Atšaukti</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
