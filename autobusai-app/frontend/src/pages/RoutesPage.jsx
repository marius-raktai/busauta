import React, { useEffect, useState } from "react";
import api from "../lib/api";
import { Card, Button, Input, Modal } from "../components/UI";
import { Plus, Pencil, Trash, MapPin, X } from "@phosphor-icons/react";

export default function RoutesPage({ canEdit = true, canDelete = true }) {
  const [routes, setRoutes] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", code: "", duration_min: 30, notes: "", stops: [{ name: "", time: "" }] });

  const load = async () => {
    const { data } = await api.get("/routes");
    setRoutes(data);
  };

  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t); }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ name: "", code: "", duration_min: 30, notes: "", stops: [{ name: "", time: "" }] });
    setOpen(true);
  };

  const openEdit = (r) => {
    setEditing(r);
    setForm({ name: r.name, code: r.code, duration_min: r.duration_min, notes: r.notes || "", stops: r.stops.length ? r.stops : [{ name: "", time: "" }] });
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    const payload = { ...form, duration_min: Number(form.duration_min), stops: form.stops.filter(s => s.name) };
    if (editing) await api.put(`/routes/${editing.id}`, payload);
    else await api.post("/routes", payload);
    setOpen(false);
    load();
  };

  const remove = async (id) => {
    if (!window.confirm("Ar tikrai ištrinti?")) return;
    await api.delete(`/routes/${id}`);
    load();
  };

  const addStop = () => setForm({ ...form, stops: [...form.stops, { name: "", time: "" }] });
  const updateStop = (i, k, v) => {
    const stops = [...form.stops];
    stops[i] = { ...stops[i], [k]: v };
    setForm({ ...form, stops });
  };
  const removeStop = (i) => setForm({ ...form, stops: form.stops.filter((_, idx) => idx !== i) });

  return (
    <div className="p-8 space-y-6" data-testid="routes-page">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-500 mb-2">Tinklas</p>
          <h1 className="text-4xl font-bold tracking-tight">Maršrutai</h1>
        </div>
        {canEdit && <Button onClick={openNew} data-testid="add-route-btn"><Plus size={16} weight="bold" /> Naujas maršrutas</Button>}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {routes.length === 0 && <p className="text-zinc-500 col-span-full text-center py-12">Maršrutų nėra</p>}
        {routes.map((r) => (
          <Card key={r.id} className="p-5 hover:border-zinc-400 transition-colors" data-testid={`route-card-${r.id}`}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="font-mono text-xs text-zinc-500 uppercase tracking-wider">{r.code}</p>
                <h3 className="text-lg font-bold tracking-tight mt-1">{r.name}</h3>
              </div>
              {canEdit && (
                <div className="flex gap-1">
                  <button onClick={() => openEdit(r)} className="p-1.5 hover:bg-zinc-200 rounded-sm" data-testid={`edit-route-${r.id}`}><Pencil size={14} /></button>
                  {canDelete && <button onClick={() => remove(r.id)} className="p-1.5 hover:bg-red-100 text-red-600 rounded-sm" data-testid={`delete-route-${r.id}`}><Trash size={14} /></button>}
                </div>
              )}
            </div>
            <p className="text-xs text-zinc-500 mb-3">{r.duration_min} min · {r.stops.length} stotelės</p>
            <div className="space-y-1 border-t border-zinc-100 pt-3">
              {r.stops.slice(0, 4).map((s, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <MapPin size={12} className="text-zinc-400" />
                  <span className="font-mono text-xs text-zinc-500 w-12">{s.time}</span>
                  <span className="truncate">{s.name}</span>
                </div>
              ))}
              {r.stops.length > 4 && <p className="text-xs text-zinc-400 pl-5">+{r.stops.length - 4} daugiau</p>}
            </div>
          </Card>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Redaguoti maršrutą" : "Naujas maršrutas"}>
        <form onSubmit={submit} className="space-y-4 max-h-[70vh] overflow-y-auto" data-testid="route-form">
          <Input label="Pavadinimas" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="route-name-input" />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Kodas" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} data-testid="route-code-input" />
            <Input label="Trukmė (min)" type="number" min="1" value={form.duration_min} onChange={(e) => setForm({ ...form, duration_min: e.target.value })} data-testid="route-duration-input" />
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs uppercase tracking-wider font-semibold text-zinc-700">Stotelės</label>
              <button type="button" onClick={addStop} className="text-xs text-blue-600 hover:underline font-semibold" data-testid="add-stop-btn">+ Pridėti</button>
            </div>
            <div className="space-y-2">
              {form.stops.map((s, i) => (
                <div key={i} className="flex gap-2">
                  <input value={s.time} onChange={(e) => updateStop(i, "time", e.target.value)} placeholder="08:30" className="w-20 px-2 py-1.5 border border-zinc-300 rounded-sm font-mono text-sm" />
                  <input value={s.name} onChange={(e) => updateStop(i, "name", e.target.value)} placeholder="Stotelės pavadinimas" className="flex-1 px-2 py-1.5 border border-zinc-300 rounded-sm text-sm" />
                  <button type="button" onClick={() => removeStop(i)} className="p-1.5 text-zinc-500 hover:text-red-600"><X size={14} /></button>
                </div>
              ))}
            </div>
          </div>
          <Input label="Pastabos" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <div className="flex gap-2 pt-2">
            <Button type="submit" data-testid="route-submit-btn">Išsaugoti</Button>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Atšaukti</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
