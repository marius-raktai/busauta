import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth, formatApiErrorDetail } from "../context/AuthContext";
import { Bus, UserPlus } from "@phosphor-icons/react";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "driver", phone: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await register(form);
      const role = data.role;
      navigate(role === "driver" ? "/vairuotojas" : role === "dispatcher" ? "/dispeceris" : "/admin");
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4 py-12">
      <div className="max-w-md w-full">
        <div className="flex items-center gap-2 mb-8">
          <Bus size={28} weight="duotone" />
          <span className="font-mono text-sm tracking-[0.2em] uppercase">Autobusai · LT</span>
        </div>
        <p className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-500 mb-2">Registracija</p>
        <h2 className="text-3xl font-bold tracking-tight mb-8">Sukurti naują paskyrą</h2>

        <form onSubmit={submit} className="space-y-4" data-testid="register-form">
          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-700 mb-1.5">Vardas Pavardė</label>
            <input required value={form.name} onChange={update("name")} className="w-full px-3 py-2.5 border border-zinc-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-600" data-testid="register-name-input" />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-700 mb-1.5">El. paštas</label>
            <input type="email" required value={form.email} onChange={update("email")} className="w-full px-3 py-2.5 border border-zinc-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-600" data-testid="register-email-input" />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-700 mb-1.5">Telefonas</label>
            <input value={form.phone} onChange={update("phone")} className="w-full px-3 py-2.5 border border-zinc-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-600" data-testid="register-phone-input" />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-700 mb-1.5">Vaidmuo</label>
            <select value={form.role} onChange={update("role")} className="w-full px-3 py-2.5 border border-zinc-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white" data-testid="register-role-select">
              <option value="driver">Vairuotojas</option>
              <option value="dispatcher">Dispečeris</option>
              <option value="admin">Administratorius</option>
            </select>
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-700 mb-1.5">Slaptažodis</label>
            <input type="password" required minLength={6} value={form.password} onChange={update("password")} className="w-full px-3 py-2.5 border border-zinc-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-600" data-testid="register-password-input" />
          </div>
          {error && <div className="text-sm text-red-600 border-l-2 border-red-600 pl-3 py-1" data-testid="register-error">{error}</div>}
          <button type="submit" disabled={loading} className="w-full bg-zinc-950 hover:bg-zinc-800 text-white py-2.5 rounded-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50" data-testid="register-submit-btn">
            <UserPlus size={18} weight="bold" />
            {loading ? "Registruojama..." : "Registruotis"}
          </button>
        </form>

        <div className="mt-6 text-sm text-zinc-600">
          Jau turite paskyrą? <Link to="/" className="text-blue-600 font-semibold hover:underline" data-testid="goto-login-link">Prisijunkite</Link>
        </div>
      </div>
    </div>
  );
}
