import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth, formatApiErrorDetail } from "../context/AuthContext";
import { Bus, SignIn } from "@phosphor-icons/react";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await login(email, password);
      const role = data.role;
      navigate(role === "driver" ? "/vairuotojas" : role === "dispatcher" ? "/dispeceris" : "/admin");
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    if (role === "admin") { setEmail("admin@autobusai.lt"); setPassword("admin123"); }
    if (role === "dispatcher") { setEmail("dispeceris@autobusai.lt"); setPassword("dispatch123"); }
    if (role === "driver") { setEmail("vairuotojas@autobusai.lt"); setPassword("driver123"); }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">
      {/* Left Hero */}
      <div className="hidden lg:flex flex-col justify-between bg-zinc-950 text-white p-12 relative overflow-hidden">
        <div className="flex items-center gap-3">
          <Bus size={32} weight="duotone" />
          <span className="font-mono text-sm tracking-[0.2em] uppercase">Autobusai · LT</span>
        </div>
        <div>
          <h1 className="text-5xl xl:text-6xl font-bold tracking-tight leading-none">
            Vairuotojų grafikai.<br />
            <span className="text-zinc-500">Realiu laiku.</span>
          </h1>
          <p className="mt-6 text-zinc-400 text-base max-w-md leading-relaxed">
            Tvarkykite pamainas, maršrutus ir užimtumą vienoje vietoje. Vairuotojai atsižymi atliktus darbus, dispečeriai mato viską realiu laiku.
          </p>
        </div>
        <div className="font-mono text-xs text-zinc-500 tracking-wider uppercase">
          v1.0 · 2026
        </div>
      </div>

      {/* Right Form */}
      <div className="flex flex-col justify-center p-8 sm:p-16">
        <div className="max-w-md w-full mx-auto">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <Bus size={28} weight="duotone" />
            <span className="font-mono text-sm tracking-[0.2em] uppercase">Autobusai</span>
          </div>
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-500 mb-2">Prisijungimas</p>
          <h2 className="text-3xl font-bold tracking-tight mb-8">Sveiki sugrįžę</h2>

          <form onSubmit={submit} className="space-y-4" data-testid="login-form">
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-700 mb-1.5">El. paštas</label>
              <input
                type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2.5 border border-zinc-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all"
                data-testid="login-email-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-700 mb-1.5">Slaptažodis</label>
              <input
                type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2.5 border border-zinc-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all"
                data-testid="login-password-input"
              />
            </div>
            {error && <div className="text-sm text-red-600 border-l-2 border-red-600 pl-3 py-1" data-testid="login-error">{error}</div>}
            <button
              type="submit" disabled={loading}
              className="w-full bg-zinc-950 hover:bg-zinc-800 text-white py-2.5 rounded-sm font-semibold tracking-wide flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              data-testid="login-submit-btn"
            >
              <SignIn size={18} weight="bold" />
              {loading ? "Prisijungiama..." : "Prisijungti"}
            </button>
          </form>

          <div className="mt-6 text-sm text-zinc-600">
            Neturite paskyros? <Link to="/registracija" className="text-blue-600 font-semibold hover:underline" data-testid="goto-register-link">Registruokitės</Link>
          </div>

          <div className="mt-10 pt-6 border-t border-zinc-200">
            <p className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-500 mb-3">Demo prisijungimai</p>
            <div className="grid grid-cols-3 gap-2">
              <button type="button" onClick={() => fillDemo("admin")} className="text-xs px-2 py-1.5 border border-zinc-300 hover:bg-zinc-100 rounded-sm transition-colors" data-testid="demo-admin-btn">Admin</button>
              <button type="button" onClick={() => fillDemo("dispatcher")} className="text-xs px-2 py-1.5 border border-zinc-300 hover:bg-zinc-100 rounded-sm transition-colors" data-testid="demo-dispatcher-btn">Dispečeris</button>
              <button type="button" onClick={() => fillDemo("driver")} className="text-xs px-2 py-1.5 border border-zinc-300 hover:bg-zinc-100 rounded-sm transition-colors" data-testid="demo-driver-btn">Vairuotojas</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
