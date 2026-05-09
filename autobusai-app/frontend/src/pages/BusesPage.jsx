import React, { useEffect, useState } from "react";
import api from "../lib/api";
import { Card, Button, Input, Select, Modal, Badge, STATUS_LABELS } from "../components/UI";
import { Plus, Pencil, Trash, Bus as BusIcon } from "@phosphor-icons/react";

export default function BusesPage({ canEdit = true, canDelete = true }) {
  const [buses, setBuses] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ plate_number: "", model: "", capacity: 50, vehicle_type: "bus", status: "idle", notes: "" });

  const load = async () => {
    const { data } = await api.get("/buses");
    setBuses(data);
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 7000);
    return () => clearInterval(t);
  }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ plate_number: "", model: "", capacity: 50, vehicle_type: "bus", status: "idle", notes: "" });
    setOpen(true);
  };

  const openEdit = (bus) => {
    setEditing(bus);
    setForm({ plate_number: bus.plate_number, model: bus.model, capacity: bus.capacity, vehicle_type: bus.vehicle_type || "bus", status: bus.status, notes: bus.notes || "" });
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    const payload = { ...form, capacity: Number(form.capacity) };
    if (editing) await api.put(`/buses/${editing.id}`, payload);
    else await api.post("/buses", payload);
    setOpen(false);
    load();
  };

  const remove = async (id) => {
    if (!window.confirm("Ar tikrai ištrinti?")) return;
    await api.delete(`/buses/${id}`);
    load();
  };

  return (
    <div className="p-8 space-y-6" data-testid="buses-page">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-500 mb-2">Autoparkas</p>
          <h1 className="text-4xl font-bold tracking-tight">Autobusai</h1>
        </div>
        {canEdit && (
          <Button onClick={openNew} data-testid="add-bus-btn">
            <Plus size={16} weight="bold" /> Pridėti autobusą
          </Button>
        )}
      </div>

      <Card>
        <table className="w-full text-sm" data-testid="buses-table">
          <thead>
            <tr className="bg-zinc-50 border-b border-zinc-200">
              <th className="text-left px-6 py-3 text-xs uppercase tracking-wider font-semibold text-zinc-600">Numeris</th>
              <th className="text-left px-6 py-3 text-xs uppercase tracking-wider font-semibold text-zinc-600">Modelis</th>
              <th className="text-left px-6 py-3 text-xs uppercase tracking-wider font-semibold text-zinc-600">Tipas</th>
              <th className="text-left px-6 py-3 text-xs uppercase tracking-wider font-semibold text-zinc-600">Talpa</th>
              <th className="text-left px-6 py-3 text-xs uppercase tracking-wider font-semibold text-zinc-600">Statusas</th>
              <th className="text-left px-6 py-3 text-xs uppercase tracking-wider font-semibold text-zinc-600">Pastabos</th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {buses.length === 0 && <tr><td colSpan={7} className="text-center py-12 text-zinc-500">Autobusų nėra</td></tr>}
            {buses.map((b) => (
              <tr key={b.id} className="border-b border-zinc-100 hover:bg-zinc-50">
                <td className="px-6 py-3 font-mono font-semibold">{b.plate_number}</td>
                <td className="px-6 py-3">{b.model}</td>
                <td className="px-6 py-3"><span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-sm bg-zinc-100 text-zinc-700">{ {bus:"Autobusas", minibus:"Mikroautobusas", car:"Lengvasis"}[b.vehicle_type || "bus"] }</span></td>
                <td className="px-6 py-3 font-mono">{b.capacity}</td>
                <td className="px-6 py-3"><Badge status={b.status}>{STATUS_LABELS[b.status]}</Badge></td>
                <td className="px-6 py-3 text-zinc-600 truncate max-w-xs">{b.notes || "—"}</td>
                <td className="px-6 py-3 text-right">
                  <div className="flex justify-end gap-1">
                    {canEdit && <button onClick={() => openEdit(b)} className="p-1.5 hover:bg-zinc-200 rounded-sm" data-testid={`edit-bus-${b.id}`}><Pencil size={16} /></button>}
                    {canDelete && <button onClick={() => remove(b.id)} className="p-1.5 hover:bg-red-100 text-red-600 rounded-sm" data-testid={`delete-bus-${b.id}`}><Trash size={16} /></button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Redaguoti autobusą" : "Naujas autobusas"}>
        <form onSubmit={submit} className="space-y-4" data-testid="bus-form">
          <Input label="Valstybinis numeris" required value={form.plate_number} onChange={(e) => setForm({ ...form, plate_number: e.target.value })} data-testid="bus-plate-input" />
          <Input label="Modelis" required value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} data-testid="bus-model-input" />
          <Select label="Transporto priemonės tipas" value={form.vehicle_type} onChange={(e) => setForm({ ...form, vehicle_type: e.target.value })} data-testid="bus-vehicle-type-select">
            <option value="bus">Autobusas (didelis)</option>
            <option value="minibus">Mikroautobusas</option>
            <option value="car">Lengvasis automobilis (oro uostams)</option>
          </Select>
          <Input label="Talpa (vietų)" type="number" min="1" required value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} data-testid="bus-capacity-input" />
          <Select label="Statusas" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} data-testid="bus-status-select">
            <option value="idle">Laisvas</option>
            <option value="active">Aktyvus</option>
            <option value="maintenance">Remontas</option>
          </Select>
          <Input label="Pastabos" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} data-testid="bus-notes-input" />
          <div className="flex gap-2 pt-2">
            <Button type="submit" data-testid="bus-submit-btn">Išsaugoti</Button>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Atšaukti</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
