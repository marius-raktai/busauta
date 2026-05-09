import React, { useEffect, useState } from "react";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { Card, Button, Input, Select, Modal, Badge, STATUS_LABELS } from "../components/UI";
import { Plus, Trash, Pencil, Airplane, Printer, Funnel } from "@phosphor-icons/react";

const ORDER_STATUS = {
  new: "Naujas",
  confirmed: "Patvirtintas",
  in_progress: "Vykdomas",
  completed: "Atliktas",
  cancelled: "Atšauktas",
};

const blankForm = {
  pickup_date: new Date().toISOString().slice(0, 10),
  pickup_time: "",
  delivery_time: "",
  pickup_location: "",
  delivery_location: "",
  customer: { name: "", company_code: "", vat_code: "", address: "", phone: "", email: "" },
  vehicle_type: "car",
  seats: "",
  bus_id: "",
  driver_id: "",
  price: "",
  status: "new",
  notes: "",
};

export default function AirportOrdersPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [orders, setOrders] = useState([]);
  const [cars, setCars] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [filter, setFilter] = useState({ date_from: "", date_to: "", status: "" });
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blankForm);

  const load = async () => {
    const params = { is_airport: true };
    if (filter.date_from) params.date_from = filter.date_from;
    if (filter.date_to) params.date_to = filter.date_to;
    if (filter.status) params.status = filter.status;
    const { data } = await api.get("/orders", { params });
    // Hide bus orders – only show car/minibus or unassigned
    const filtered = data.filter((o) => {
      if (!o.vehicle_type) return true;
      return o.vehicle_type !== "bus";
    });
    setOrders(filtered);
  };

  const loadResources = async () => {
    const [b, d] = await Promise.all([api.get("/buses"), api.get("/users/drivers")]);
    // Only cars and minibuses for airport transfers
    setCars(b.data.filter((x) => x.vehicle_type === "car" || x.vehicle_type === "minibus"));
    setDrivers(d.data);
  };

  useEffect(() => { loadResources(); }, []);
  useEffect(() => { load(); const t = setInterval(load, 8000); return () => clearInterval(t); /* eslint-disable-next-line */ }, [filter]);

  const openNew = () => {
    setEditing(null);
    setForm({ ...blankForm, pickup_date: filter.date_from || new Date().toISOString().slice(0, 10) });
    setOpen(true);
  };

  const openEdit = (o) => {
    setEditing(o);
    setForm({
      pickup_date: o.pickup_date,
      pickup_time: o.pickup_time || "",
      delivery_time: o.delivery_time || "",
      pickup_location: o.pickup_location,
      delivery_location: o.delivery_location,
      customer: { name: "", company_code: "", vat_code: "", address: "", phone: "", email: "", ...(o.customer || {}) },
      vehicle_type: o.vehicle_type || "car",
      seats: o.seats ?? "",
      bus_id: o.bus_id || "",
      driver_id: o.driver_id || "",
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
      is_airport: true,
      seats: form.seats === "" ? null : Number(form.seats),
      price: form.price === "" ? null : Number(form.price),
      bus_id: form.bus_id || null,
      driver_id: form.driver_id || null,
      vehicle_type: form.vehicle_type || "car",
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

  const updateCustomer = (k, v) => setForm({ ...form, customer: { ...form.customer, [k]: v } });

  return (
    <div className="p-8 space-y-6" data-testid="airport-orders-page">
      <div className="flex items-end justify-between flex-wrap gap-3 print:hidden">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-blue-600 mb-2 flex items-center gap-2">
            <Airplane size={12} weight="fill" /> Oro uosto pervežimai
          </p>
          <h1 className="text-4xl font-bold tracking-tight">Oro uostų užsakymai</h1>
          <p className="text-sm text-zinc-500 mt-1">Lengvieji automobiliai ir mikroautobusai · neapima didelių autobusų</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => window.print()} data-testid="airport-print-btn">
            <Printer size={16} weight="duotone" /> Spausdinti
          </Button>
          <Button onClick={openNew} data-testid="add-airport-order-btn">
            <Plus size={16} weight="bold" /> Naujas oro uosto užsakymas
          </Button>
        </div>
      </div>

      <Card className="p-4 print:hidden">
        <div className="flex items-end gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-zinc-700">
            <Funnel size={14} weight="duotone" /> Filtrai
          </div>
          <Input label="Nuo" type="date" value={filter.date_from} onChange={(e) => setFilter({ ...filter, date_from: e.target.value })} className="w-40" data-testid="ap-filter-from" />
          <Input label="Iki" type="date" value={filter.date_to} onChange={(e) => setFilter({ ...filter, date_to: e.target.value })} className="w-40" data-testid="ap-filter-to" />
          <Select label="Statusas" value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })} className="w-44" data-testid="ap-filter-status">
            <option value="">Visi</option>
            {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
          {(filter.date_from || filter.date_to || filter.status) && (
            <Button variant="ghost" onClick={() => setFilter({ date_from: "", date_to: "", status: "" })}>Išvalyti</Button>
          )}
        </div>
      </Card>

      <Card>
        <div className="border-b border-zinc-200 px-5 py-3 flex items-center gap-2">
          <Airplane size={18} weight="duotone" className="text-blue-600" />
          <h2 className="text-base font-bold tracking-tight">Užsakymai</h2>
          <span className="ml-auto font-mono text-xs text-zinc-500">{orders.length} įrašai</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="airport-orders-table">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase tracking-wider text-zinc-600">
                <th className="text-left px-4 py-3 font-semibold">Užsakymo data</th>
                <th className="text-left px-4 py-3 font-semibold">Auto Nr.</th>
                <th className="text-left px-4 py-3 font-semibold">Paėmimo laikas</th>
                <th className="text-left px-4 py-3 font-semibold">Pristatymo laikas</th>
                <th className="text-left px-4 py-3 font-semibold">Maršrutas</th>
                <th className="text-left px-4 py-3 font-semibold">Klientas</th>
                <th className="text-left px-4 py-3 font-semibold">Vairuotojas</th>
                <th className="text-left px-4 py-3 font-semibold">Vietų</th>
                {isAdmin && <th className="text-right px-4 py-3 font-semibold">Kaina</th>}
                <th className="text-left px-4 py-3 font-semibold">Statusas</th>
                <th className="px-4 py-3 print:hidden"></th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 && (
                <tr><td colSpan={isAdmin ? 11 : 10} className="text-center py-12 text-zinc-500">Oro uosto užsakymų nėra šiame laikotarpyje</td></tr>
              )}
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-zinc-100 hover:bg-zinc-50" data-testid={`airport-row-${o.id}`}>
                  <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">{o.pickup_date}</td>
                  <td className="px-4 py-3 font-mono font-bold whitespace-nowrap">{o.bus_plate || "—"}</td>
                  <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">{o.pickup_time || "—"}</td>
                  <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">{o.delivery_time || "—"}</td>
                  <td className="px-4 py-3">
                    <span className="truncate max-w-[200px] inline-block">{o.pickup_location} <span className="text-zinc-400">→</span> {o.delivery_location}</span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium truncate max-w-[160px]">{o.customer?.name || "—"}</p>
                    {o.customer?.phone && <p className="text-xs text-zinc-500 font-mono">{o.customer.phone}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs">{o.driver_name || "—"}</td>
                  <td className="px-4 py-3 font-mono">{o.seats ?? "—"}</td>
                  {isAdmin && <td className="px-4 py-3 text-right font-mono font-bold">{o.price != null ? `€${o.price.toFixed(2)}` : "—"}</td>}
                  <td className="px-4 py-3">
                    <select value={o.status} onChange={(e) => updateStatus(o.id, e.target.value)} className="text-xs px-2 py-1 border border-zinc-300 rounded-sm bg-white" data-testid={`ap-status-${o.id}`}>
                      {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right print:hidden">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openEdit(o)} className="p-1.5 hover:bg-zinc-200 rounded-sm" data-testid={`ap-edit-${o.id}`}><Pencil size={14} /></button>
                      {isAdmin && <button onClick={() => remove(o.id)} className="p-1.5 hover:bg-red-100 text-red-600 rounded-sm" data-testid={`ap-delete-${o.id}`}><Trash size={14} /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Redaguoti oro uosto užsakymą" : "Naujas oro uosto užsakymas"}>
        <form onSubmit={submit} className="space-y-4 max-h-[75vh] overflow-y-auto pr-2" data-testid="airport-order-form">
          <div className="bg-blue-50 border border-blue-200 px-3 py-2 rounded-sm flex items-center gap-2 text-sm text-blue-800">
            <Airplane size={14} weight="fill" /> Oro uosto pervežimas (lengvasis automobilis arba mikroautobusas)
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Input label="Užsakymo data" type="date" required value={form.pickup_date} onChange={(e) => setForm({ ...form, pickup_date: e.target.value })} data-testid="ap-pickup-date" />
            <Input label="Paėmimo laikas" type="time" required value={form.pickup_time} onChange={(e) => setForm({ ...form, pickup_time: e.target.value })} data-testid="ap-pickup-time" />
            <Input label="Pristatymo laikas" type="time" value={form.delivery_time} onChange={(e) => setForm({ ...form, delivery_time: e.target.value })} data-testid="ap-delivery-time" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input label="Paimti iš" required value={form.pickup_location} onChange={(e) => setForm({ ...form, pickup_location: e.target.value })} data-testid="ap-pickup-loc" placeholder="pvz. Vilnius, Geležinkelio g. 16" />
            <Input label="Vežti į" required value={form.delivery_location} onChange={(e) => setForm({ ...form, delivery_location: e.target.value })} data-testid="ap-delivery-loc" placeholder="pvz. VNO oro uostas" />
          </div>

          <div className="border-t border-zinc-200 pt-4">
            <p className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-700 mb-3">Užsakovo rekvizitai</p>
            <div className="space-y-3">
              <Input label="Pavadinimas / Vardas" value={form.customer.name} onChange={(e) => updateCustomer("name", e.target.value)} data-testid="ap-cust-name" />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Įmonės kodas" value={form.customer.company_code || ""} onChange={(e) => updateCustomer("company_code", e.target.value)} />
                <Input label="PVM kodas" value={form.customer.vat_code || ""} onChange={(e) => updateCustomer("vat_code", e.target.value)} />
              </div>
              <Input label="Adresas" value={form.customer.address || ""} onChange={(e) => updateCustomer("address", e.target.value)} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Telefonas" value={form.customer.phone || ""} onChange={(e) => updateCustomer("phone", e.target.value)} data-testid="ap-cust-phone" />
                <Input label="El. paštas" type="email" value={form.customer.email || ""} onChange={(e) => updateCustomer("email", e.target.value)} />
              </div>
            </div>
          </div>

          <div className="border-t border-zinc-200 pt-4">
            <p className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-700 mb-3">Priskyrimas</p>
            <div className="grid grid-cols-2 gap-3">
              <Select label="Tipas" value={form.vehicle_type} onChange={(e) => setForm({ ...form, vehicle_type: e.target.value })} data-testid="ap-vehicle-type">
                <option value="car">Lengvasis automobilis</option>
                <option value="minibus">Mikroautobusas</option>
              </Select>
              <Input label="Vietų sk." type="number" min="0" value={form.seats} onChange={(e) => setForm({ ...form, seats: e.target.value })} data-testid="ap-seats" />
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <Select label="Automobilis" value={form.bus_id} onChange={(e) => setForm({ ...form, bus_id: e.target.value })} data-testid="ap-car-select">
                <option value="">— Nepriskirta —</option>
                {cars.map((b) => <option key={b.id} value={b.id}>{b.plate_number} · {b.model} ({b.capacity} v.)</option>)}
              </Select>
              <Select label="Vairuotojas" value={form.driver_id} onChange={(e) => setForm({ ...form, driver_id: e.target.value })} data-testid="ap-driver-select">
                <option value="">— Nepriskirta —</option>
                {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
            </div>
            {cars.length === 0 && (
              <p className="text-xs text-yellow-700 mt-2 bg-yellow-50 border border-yellow-200 px-2 py-1 rounded-sm">
                Nėra užregistruotų lengvųjų automobilių. Pridėkite juos „Autobusai" puslapyje (tipas: Lengvasis automobilis).
              </p>
            )}
          </div>

          {isAdmin && (
            <div className="border-t border-zinc-200 pt-4">
              <Input label="Kaina (€) — matoma tik administratoriui" type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} data-testid="ap-price" />
            </div>
          )}

          <Input label="Papildoma info" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} data-testid="ap-notes" />

          <div className="flex gap-2 pt-2 sticky bottom-0 bg-white border-t border-zinc-100 -mx-6 px-6 py-3 -mb-6">
            <Button type="submit" data-testid="ap-submit">{editing ? "Išsaugoti" : "Sukurti"}</Button>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Atšaukti</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
