import React, { useEffect, useState } from "react";
import api from "../lib/api";
import { Card, Button, Input, Select, Modal, Badge } from "../components/UI";
import { Plus, Trash, Users } from "@phosphor-icons/react";

const ROLE_LABELS = { admin: "Administratorius", dispatcher: "Dispečeris", driver: "Vairuotojas" };

export default function DriversPage() {
  const [users, setUsers] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", role: "driver", password: "" });

  const load = async () => {
    const { data } = await api.get("/users");
    setUsers(data);
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    await api.post("/auth/register", form);
    setOpen(false);
    setForm({ name: "", email: "", phone: "", role: "driver", password: "" });
    load();
  };

  const remove = async (id) => {
    if (!window.confirm("Ištrinti vartotoją?")) return;
    await api.delete(`/users/${id}`);
    load();
  };

  return (
    <div className="p-8 space-y-6" data-testid="drivers-page">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-500 mb-2">Personalas</p>
          <h1 className="text-4xl font-bold tracking-tight">Vairuotojai ir personalas</h1>
        </div>
        <Button onClick={() => setOpen(true)} data-testid="add-user-btn"><Plus size={16} weight="bold" /> Naujas vartotojas</Button>
      </div>

      <Card>
        <table className="w-full text-sm" data-testid="users-table">
          <thead>
            <tr className="bg-zinc-50 border-b border-zinc-200">
              <th className="text-left px-6 py-3 text-xs uppercase tracking-wider font-semibold text-zinc-600">Vardas</th>
              <th className="text-left px-6 py-3 text-xs uppercase tracking-wider font-semibold text-zinc-600">El. paštas</th>
              <th className="text-left px-6 py-3 text-xs uppercase tracking-wider font-semibold text-zinc-600">Telefonas</th>
              <th className="text-left px-6 py-3 text-xs uppercase tracking-wider font-semibold text-zinc-600">Vaidmuo</th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-zinc-100 hover:bg-zinc-50">
                <td className="px-6 py-3 font-medium">{u.name}</td>
                <td className="px-6 py-3 font-mono text-xs">{u.email}</td>
                <td className="px-6 py-3 font-mono text-xs">{u.phone || "—"}</td>
                <td className="px-6 py-3">
                  <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-sm ${u.role === "admin" ? "bg-zinc-950 text-white" : u.role === "dispatcher" ? "bg-blue-100 text-blue-800" : "bg-zinc-100 text-zinc-700"}`}>
                    {ROLE_LABELS[u.role]}
                  </span>
                </td>
                <td className="px-6 py-3 text-right">
                  <button onClick={() => remove(u.id)} className="p-1.5 hover:bg-red-100 text-red-600 rounded-sm" data-testid={`delete-user-${u.id}`}><Trash size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Naujas vartotojas">
        <form onSubmit={submit} className="space-y-4" data-testid="user-form">
          <Input label="Vardas Pavardė" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="user-name-input" />
          <Input label="El. paštas" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} data-testid="user-email-input" />
          <Input label="Telefonas" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} data-testid="user-phone-input" />
          <Select label="Vaidmuo" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} data-testid="user-role-select">
            <option value="driver">Vairuotojas</option>
            <option value="dispatcher">Dispečeris</option>
            <option value="admin">Administratorius</option>
          </Select>
          <Input label="Slaptažodis" type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} data-testid="user-password-input" />
          <div className="flex gap-2 pt-2">
            <Button type="submit" data-testid="user-submit-btn">Sukurti</Button>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Atšaukti</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
