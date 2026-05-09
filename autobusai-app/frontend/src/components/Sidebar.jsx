import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Bus, House, Users, MapPin, Calendar, SignOut, Gauge, Receipt, Notebook, Airplane } from "@phosphor-icons/react";

export default function Sidebar({ role }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const adminLinks = [
    { to: "/admin", label: "Apžvalga", icon: House, end: true },
    { to: "/admin/zurnalas", label: "Dienos žurnalas", icon: Notebook },
    { to: "/admin/uzsakymai", label: "Užsakymai", icon: Receipt },
    { to: "/admin/oro-uostai", label: "Oro uostai", icon: Airplane },
    { to: "/admin/vairuotojai", label: "Vairuotojai", icon: Users },
    { to: "/admin/autobusai", label: "Autobusai", icon: Bus },
    { to: "/admin/marsrutai", label: "Maršrutai", icon: MapPin },
    { to: "/admin/grafikai", label: "Grafikai", icon: Calendar },
  ];

  const dispatcherLinks = [
    { to: "/dispeceris", label: "Pulpitas", icon: Gauge, end: true },
    { to: "/dispeceris/zurnalas", label: "Dienos žurnalas", icon: Notebook },
    { to: "/dispeceris/uzsakymai", label: "Užsakymai", icon: Receipt },
    { to: "/dispeceris/oro-uostai", label: "Oro uostai", icon: Airplane },
    { to: "/dispeceris/grafikai", label: "Grafikai", icon: Calendar },
    { to: "/dispeceris/marsrutai", label: "Maršrutai", icon: MapPin },
    { to: "/dispeceris/autobusai", label: "Autobusai", icon: Bus },
  ];

  const links = role === "admin" ? adminLinks : dispatcherLinks;

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <aside className="w-64 shrink-0 bg-zinc-50 border-r border-zinc-200 flex flex-col h-screen sticky top-0" data-testid="sidebar">
      <div className="p-6 border-b border-zinc-200">
        <div className="flex items-center gap-2">
          <Bus size={24} weight="duotone" className="text-zinc-950" />
          <span className="font-mono text-xs tracking-[0.2em] uppercase font-semibold">Autobusai</span>
        </div>
        <p className="text-xs text-zinc-500 mt-1 uppercase tracking-wider">{role === "admin" ? "Administratorius" : "Dispečeris"}</p>
      </div>

      <nav className="flex-1 p-3 space-y-0.5">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-medium transition-all ${
                  isActive
                    ? "bg-zinc-950 text-white"
                    : "text-zinc-700 hover:bg-zinc-200 hover:translate-y-[-1px]"
                }`
              }
              data-testid={`nav-${link.label.toLowerCase()}`}
            >
              <Icon size={18} weight="duotone" />
              {link.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-zinc-200">
        <div className="px-3 py-2 mb-2">
          <p className="text-sm font-semibold truncate">{user?.name}</p>
          <p className="text-xs text-zinc-500 truncate">{user?.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-medium text-zinc-700 hover:bg-zinc-200 transition-all"
          data-testid="logout-btn"
        >
          <SignOut size={18} weight="duotone" />
          Atsijungti
        </button>
      </div>
    </aside>
  );
}
