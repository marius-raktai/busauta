import React, { useEffect, useState, useRef } from "react";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { Card, Button, Input, Select, Modal, Badge } from "../components/UI";
import { Plus, Trash, Pencil, Airplane, Upload, Receipt, Funnel, FileXls } from "@phosphor-icons/react";

const ORDER_STATUS = {
  new: "Naujas",
  confirmed: "Patvirtintas",
  in_progress: "Vykdomas",
  completed: "Atliktas",
  cancelled: "Atšauktas",
};

const VEHICLE_LABELS = { bus: "Autobusas", minibus: "Mikroautobusas", car: "Lengvasis" };

const blankForm = {
  order_number: "",
  pickup_date: new Date().toISOString().slice(0, 10),
  pickup_time: "",
  delivery_time: "",
  pickup_location: "",
  delivery_location: "",
  customer: { name: "", company_code: "", vat_code: "", address: "", phone: "", email: "" },
  is_airport: false,
  vehicle_type: "",
  seats: "",
  bus_id: "",
  driver_id: "",
  shift_id: "",
  price: "",
  status: "new",
  notes: "",
};

export default function OrdersPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [orders, setOrders] = useState([]);
  const [buses, setBuses] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [filter, setFilter] = useState({ date_from: "", date_to: "", is_airport: "", status: "" });
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [importResult, setImportResult] = useState(null);
  const [importing, setImporting] = useState(false);
  const fileRef = useRef(null);

  const load = async () => {
    const params = {};
    if (filter.date_from) params.date_from = filter.date_from;
    if (filter.date_to) params.date_to = filter.date_to;
    if (filter.is_airport !== "") params.is_airport = filter.is_airport;
    if (filter.status) params.status = filter.status;
    const { data } = await api.get("/orders", { params });
    setOrders(data);
  };

  const loadResources = async () => {
    const [b, d] = await Promise.all([api.get("/buses"), api.get("/users/drivers")]);
    setBuses(b.data);
    setDrivers(d.data);
  };

  useEffect(() => { loadResources(); }, []);
  useEffect(() => { load(); const t = setInterval(load, 8000); return () => clearInterval(t); /* eslint-disable-next-line */ }, [filter]);

  const openNew = () => {
    setEditing(null);
    setForm(blankForm);
    setOpen(true);
  };

  const openEdit = (o) => {
    setEditing(o);
    setForm({
      order_number: o.order_number || "",
      pickup_date: o.pickup_date,
      pickup_time: o.pickup_time || "",
      delivery_time: o.delivery_time || "",
      pickup_location: o.pickup_location,
      delivery_location: o.delivery_location,
      customer: { name: "", company_code: "", vat_code: "", address: "", phone: "", email: "", ...(o.customer || {}) },
      is_airport: o.is_airport || false,
      vehicle_type: o.vehicle_type || "",
      seats: o.seats ?? "",
      bus_id: o.bus_id || "",
      driver_id: o.driver_id || "",
      shift_id: o.shift_id || "",
      price: o.price ?? "",
      status: o.status,
      notes: o.notes || "",
    });
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      seats: form.seats === "" ? null : Number(form.seats),
      price: form.price === "" ? null : Number(form.price),
      bus_id: form.bus_id || null,
      driver_id: form.driver_id || null,
      shift_id: form.shift_id || null,
      vehicle_type: form.vehicle_type || null,
    };
    if (editing) await api.put(`/orders/${editing.id}`, payload);
    else await api.post("/orders", payload);
    setOpen(false);
    load();
  };

  const remove = async (id) => {
    if (!window.confirm("Ištrinti užsakymą?")) return;
    await api.delete(`/orders/${id}`);
    load();
  };

  const updateStatus = async (id, status) => {
    await api.put(`/orders/${id}`, { status });
    load();
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setImportResult(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const { data } = await api.post("/orders/import", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setImportResult(data);
      load();
    } catch (err) {
      setImportResult({ error: err.response?.data?.detail || err.message });
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const updateCustomer = (k, v) => setForm({ ...form, customer: { ...form.customer, [k]: v } });

  return (
    <div className="p-8 space-y-6" data-testid="orders-page">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-500 mb-2 flex items-center gap-2">
            <Receipt size={12} weight="duotone" /> Užsakymai
          </p>
          <h1 className="text-4xl font-bold tracking-tight">Klientų užsakymai</h1>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <>
              <input ref={fileRef} type="file" accept=".xlsx,.xls" onChange={handleImport} className="hidden" data-testid="excel-file-input" />
              <Button variant="secondary" onClick={() => fileRef.current?.click()} disabled={importing} data-testid="import-excel-btn">
                <FileXls size={16} weight="duotone" /> {importing ? "Įkeliama..." : "Įkelti iš Excel"}
              </Button>
            </>
          )}
          <Button onClick={openNew} data-testid="add-order-btn"><Plus size={16} weight="bold" /> Naujas užsakymas</Button>
        </div>
      </div>

      {importResult && (
        <Card className="p-4" data-testid="import-result">
          {importResult.error ? (
            <p className="text-red-600 text-sm">Klaida: {importResult.error}</p>
          ) : (
            <div className="text-sm">
              <p className="font-semibold mb-1">Importavimas baigtas</p>
              <p className="text-zinc-600">Importuota: <span className="font-bold text-green-700">{importResult.imported}</span> · Praleista: <span className="font-mono">{importResult.skipped}</span></p>
              <details className="mt-2">
                <summary className="cursor-pointer text-xs text-zinc-500 hover:text-zinc-900">Detaliai pagal lapus</summary>
                <ul className="mt-2 space-y-1 text-xs font-mono">
                  {importResult.sheets?.map((s, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="w-32 truncate">{s.sheet}</span>
                      <span className="text-green-700">+{s.imported}</span>
                      <span className="text-zinc-500">−{s.skipped}</span>
                      {s.reason && <span className="text-zinc-400 italic">({s.reason})</span>}
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          )}
        </Card>
      )}

      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-end gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-zinc-700">
            <Funnel size={14} weight="duotone" /> Filtrai
          </div>
          <Input label="Nuo" type="date" value={filter.date_from} onChange={(e) => setFilter({ ...filter, date_from: e.target.value })} className="w-40" data-testid="filter-from" />
          <Input label="Iki" type="date" value={filter.date_to} onChange={(e) => setFilter({ ...filter, date_to: e.target.value })} className="w-40" data-testid="filter-to" />
          <Select label="Statusas" value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })} className="w-44" data-testid="filter-status">
            <option value="">Visi</option>
            {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
          <Select label="Oro uostas" value={filter.is_airport} onChange={(e) => setFilter({ ...filter, is_airport: e.target.value })} className="w-40" data-testid="filter-airport">
            <option value="">Visi</option>
            <option value="true">Tik oro uostas</option>
            <option value="false">Be oro uosto</option>
          </Select>
          {(filter.date_from || filter.date_to || filter.status || filter.is_airport !== "") && (
            <Button variant="ghost" onClick={() => setFilter({ date_from: "", date_to: "", is_airport: "", status: "" })}>Išvalyti</Button>
          )}
        </div>
      </Card>

      <Card>
        <div className="border-b border-zinc-200 px-5 py-3 flex items-center gap-2">
          <h2 className="text-base font-bold tracking-tight">Užsakymai</h2>
          <span className="ml-auto font-mono text-xs text-zinc-500">{orders.length} įrašai</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="orders-table">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase tracking-wider text-zinc-600">
                <th className="text-left px-4 py-3 font-semibold">Data</th>
                <th className="text-left px-4 py-3 font-semibold">Laikas</th>
                <th className="text-left px-4 py-3 font-semibold">Maršrutas</th>
                <th className="text-left px-4 py-3 font-semibold">Klientas</th>
                <th className="text-left px-4 py-3 font-semibold">Auto</th>
                <th className="text-left px-4 py-3 font-semibold">Vairuotojas</th>
                {isAdmin && <th className="text-right px-4 py-3 font-semibold">Kaina</th>}
                <th className="text-left px-4 py-3 font-semibold">Statusas</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 && <tr><td colSpan={isAdmin ? 9 : 8} className="text-center py-12 text-zinc-500">Užsakymų nėra. Spauskite „Naujas užsakymas" arba „Įkelti iš Excel".</td></tr>}
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-zinc-100 hover:bg-zinc-50" data-testid={`order-row-${o.id}`}>
                  <td className="px-4 py-3 font-mono text-xs">{o.pickup_date}</td>
                  <td className="px-4 py-3 font-mono text-xs">{o.pickup_time || "—"}{o.delivery_time && <span className="text-zinc-400"> → {o.delivery_time}</span>}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {o.is_airport && <Airplane size={14} weight="duotone" className="text-blue-600" title="Oro uostas" />}
                      <span className="truncate max-w-[200px]">{o.pickup_location} <span className="text-zinc-400">→</span> {o.delivery_location}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium truncate max-w-[160px]">{o.customer?.name || "—"}</p>
                    {o.customer?.phone && <p className="text-xs text-zinc-500 font-mono">{o.customer.phone}</p>}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{o.bus_plate || "—"}</td>
                  <td className="px-4 py-3 text-xs">{o.driver_name || "—"}</td>
                  {isAdmin && <td className="px-4 py-3 text-right font-mono font-bold">{o.price != null ? `€${o.price.toFixed(2)}` : "—"}</td>}
                  <td className="px-4 py-3">
                    <select value={o.status} onChange={(e) => updateStatus(o.id, e.target.value)} className="text-xs px-2 py-1 border border-zinc-300 rounded-sm bg-white" data-testid={`order-status-${o.id}`}>
                      {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openEdit(o)} className="p-1.5 hover:bg-zinc-200 rounded-sm" data-testid={`edit-order-${o.id}`}><Pencil size={14} /></button>
                      {isAdmin && <button onClick={() => remove(o.id)} className="p-1.5 hover:bg-red-100 text-red-600 rounded-sm" data-testid={`delete-order-${o.id}`}><Trash size={14} /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Redaguoti užsakymą" : "Naujas užsakymas"}>
        <form onSubmit={submit} className="space-y-4 max-h-[75vh] overflow-y-auto pr-2" data-testid="order-form">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Užsakymo Nr." value={form.order_number} onChange={(e) => setForm({ ...form, order_number: e.target.value })} data-testid="order-number-input" />
            <Select label="Statusas" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} data-testid="order-status-select">
              {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Input label="Paėmimo data" type="date" required value={form.pickup_date} onChange={(e) => setForm({ ...form, pickup_date: e.target.value })} data-testid="pickup-date-input" />
            <Input label="Paėmimo laikas" type="time" value={form.pickup_time} onChange={(e) => setForm({ ...form, pickup_time: e.target.value })} data-testid="pickup-time-input" />
            <Input label="Pristatymo laikas" type="time" value={form.delivery_time} onChange={(e) => setForm({ ...form, delivery_time: e.target.value })} data-testid="delivery-time-input" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input label="Paimti iš" required value={form.pickup_location} onChange={(e) => setForm({ ...form, pickup_location: e.target.value })} data-testid="pickup-loc-input" />
            <Input label="Vežti į" required value={form.delivery_location} onChange={(e) => setForm({ ...form, delivery_location: e.target.value })} data-testid="delivery-loc-input" />
          </div>

          <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
            <input type="checkbox" checked={form.is_airport} onChange={(e) => setForm({ ...form, is_airport: e.target.checked })} className="w-4 h-4" data-testid="is-airport-checkbox" />
            <Airplane size={14} weight="duotone" /> Oro uosto pervežimas
          </label>

          <div className="border-t border-zinc-200 pt-4">
            <p className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-700 mb-3">Užsakovo rekvizitai</p>
            <div className="space-y-3">
              <Input label="Pavadinimas / Vardas" value={form.customer.name} onChange={(e) => updateCustomer("name", e.target.value)} data-testid="cust-name-input" />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Įmonės kodas" value={form.customer.company_code || ""} onChange={(e) => updateCustomer("company_code", e.target.value)} data-testid="cust-code-input" />
                <Input label="PVM kodas" value={form.customer.vat_code || ""} onChange={(e) => updateCustomer("vat_code", e.target.value)} data-testid="cust-vat-input" />
              </div>
              <Input label="Adresas" value={form.customer.address || ""} onChange={(e) => updateCustomer("address", e.target.value)} data-testid="cust-address-input" />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Telefonas" value={form.customer.phone || ""} onChange={(e) => updateCustomer("phone", e.target.value)} data-testid="cust-phone-input" />
                <Input label="El. paštas" type="email" value={form.customer.email || ""} onChange={(e) => updateCustomer("email", e.target.value)} data-testid="cust-email-input" />
              </div>
            </div>
          </div>

          <div className="border-t border-zinc-200 pt-4">
            <p className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-700 mb-3">Priskyrimas</p>
            <div className="grid grid-cols-2 gap-3">
              <Select label="Auto tipas" value={form.vehicle_type} onChange={(e) => setForm({ ...form, vehicle_type: e.target.value })} data-testid="vehicle-type-select">
                <option value="">— Nesvarbu —</option>
                <option value="car">Lengvasis</option>
                <option value="minibus">Mikroautobusas</option>
                <option value="bus">Autobusas</option>
              </Select>
              <Input label="Vietų sk." type="number" min="0" value={form.seats} onChange={(e) => setForm({ ...form, seats: e.target.value })} data-testid="seats-input" />
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <Select label="Autobusas" value={form.bus_id} onChange={(e) => setForm({ ...form, bus_id: e.target.value })} data-testid="bus-select">
                <option value="">— Nepriskirta —</option>
                {buses.map((b) => <option key={b.id} value={b.id}>{b.plate_number} · {b.model} ({VEHICLE_LABELS[b.vehicle_type] || "—"})</option>)}
              </Select>
              <Select label="Vairuotojas" value={form.driver_id} onChange={(e) => setForm({ ...form, driver_id: e.target.value })} data-testid="driver-select">
                <option value="">— Nepriskirta —</option>
                {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
            </div>
          </div>

          {isAdmin && (
            <div className="border-t border-zinc-200 pt-4">
              <Input label="Kaina (€) — matoma tik administratoriui" type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} data-testid="price-input" />
            </div>
          )}

          <Input label="Papildoma info" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} data-testid="notes-input" />

          <div className="flex gap-2 pt-2 sticky bottom-0 bg-white border-t border-zinc-100 -mx-6 px-6 py-3 -mb-6">
            <Button type="submit" data-testid="order-submit-btn">{editing ? "Išsaugoti" : "Sukurti"}</Button>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Atšaukti</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
