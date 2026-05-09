import React from "react";

export function Card({ children, className = "", ...props }) {
  return (
    <div className={`bg-white border border-zinc-200 rounded-sm ${className}`} {...props}>
      {children}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, accent }) {
  return (
    <Card className="p-5 hover:border-zinc-400 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs uppercase tracking-[0.15em] font-semibold text-zinc-500">{label}</p>
        {Icon && <Icon size={20} weight="duotone" className="text-zinc-400" />}
      </div>
      <p className={`text-3xl font-bold tracking-tight ${accent || "text-zinc-950"}`} data-testid={`stat-${label.toLowerCase().replace(/\s+/g, "-")}`}>
        {value}
      </p>
    </Card>
  );
}

export function Badge({ status, children }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-[10px] uppercase tracking-wider font-bold rounded-sm status-${status}`}>
      {children}
    </span>
  );
}

export function Button({ children, variant = "primary", className = "", ...props }) {
  const base = "inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-sm transition-all disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1";
  const variants = {
    primary: "bg-zinc-950 text-white hover:bg-zinc-800 hover:-translate-y-[1px]",
    secondary: "bg-white border border-zinc-300 text-zinc-950 hover:bg-zinc-100",
    danger: "bg-red-600 text-white hover:bg-red-700",
    success: "bg-green-600 text-white hover:bg-green-700",
    ghost: "text-zinc-700 hover:bg-zinc-100",
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Input({ label, className = "", ...props }) {
  return (
    <div>
      {label && <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-700 mb-1.5">{label}</label>}
      <input className={`w-full px-3 py-2 border border-zinc-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all ${className}`} {...props} />
    </div>
  );
}

export function Select({ label, children, className = "", ...props }) {
  return (
    <div>
      {label && <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-700 mb-1.5">{label}</label>}
      <select className={`w-full px-3 py-2 border border-zinc-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white transition-all ${className}`} {...props}>
        {children}
      </select>
    </div>
  );
}

export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/50" onClick={onClose} data-testid="modal-overlay">
      <div className="bg-white border border-zinc-200 rounded-sm w-full max-w-lg shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="border-b border-zinc-200 px-6 py-4 flex items-center justify-between">
          <h3 className="text-lg font-bold tracking-tight">{title}</h3>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-950 text-xl leading-none" data-testid="modal-close-btn">×</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export const STATUS_LABELS = {
  scheduled: "Suplanuota",
  in_progress: "Vykdoma",
  completed: "Atlikta",
  cancelled: "Atšaukta",
  active: "Aktyvus",
  idle: "Laisvas",
  maintenance: "Remontas",
};
