'use client';

import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const STATUS_LABELS = {
  pending:   'Pendiente',
  confirmed: 'Confirmada',
  cancelled: 'Cancelada',
  completed: 'Completada',
};

const STATUS_COLORS = {
  pending:   'badge-pending',
  confirmed: 'badge-confirmed',
  cancelled: 'badge-cancelled',
  completed: 'badge-completed',
};

const ACCENT = {
  pending:   '#f4cc6a',
  confirmed: '#4ade80',
  cancelled: 'rgba(248,113,113,0.65)',
  completed: 'rgba(196,170,136,0.5)',
};

const AVATAR_BG = {
  pending:   'linear-gradient(135deg,#fef9ed,#fcefc5)',
  confirmed: 'linear-gradient(135deg,#f0fdf4,#dcfce7)',
  cancelled: 'linear-gradient(135deg,#fef2f2,#fee2e2)',
  completed: 'linear-gradient(135deg,#faf8f5,#f5f0e8)',
};

function initials(name = '') {
  return name.split(' ').slice(0, 2).map(w => w[0]?.toUpperCase() || '').join('');
}

export default function AppointmentCard({ appointment, onStatusChange, compact = false }) {
  const { id, client_name, service_name, starts_at, ends_at, client_phone, status } = appointment;

  const start   = new Date(starts_at);
  const end     = new Date(ends_at);
  const timeStr = `${format(start, 'HH:mm')} – ${format(end, 'HH:mm')}`;

  /* ── MODO COMPACTO (vista semana) ── */
  if (compact) {
    return (
      <div
        className="rounded-xl p-3 transition-all duration-200 cursor-default"
        style={{
          background: '#fff',
          borderLeft: `3px solid ${ACCENT[status] || ACCENT.pending}`,
          boxShadow: '0 1px 8px rgba(168,139,101,0.07)',
          opacity: status === 'cancelled' ? 0.6 : 1,
        }}
      >
        <p className="font-sans font-semibold text-warm-500 text-xs truncate leading-tight">{client_name}</p>
        <p className="font-sans font-light text-xs truncate mt-0.5" style={{ color: '#e0849e' }}>{service_name}</p>
        <p className="font-mono text-[10px] mt-1.5" style={{ color: '#9a7c5a' }}>{timeStr}</p>
      </div>
    );
  }

  /* ── MODO COMPLETO (vista día) ── */
  return (
    <div
      className="rounded-2xl p-6 transition-all duration-200"
      style={{
        background: '#fff',
        borderLeft: `4px solid ${ACCENT[status] || ACCENT.pending}`,
        boxShadow: status === 'cancelled'
          ? '0 1px 8px rgba(168,139,101,0.05)'
          : '0 3px 20px rgba(168,139,101,0.08)',
        opacity: status === 'cancelled' ? 0.7 : 1,
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center font-serif font-medium text-sm text-warm-500 shrink-0"
            style={{ background: AVATAR_BG[status] || AVATAR_BG.pending }}
          >
            {initials(client_name)}
          </div>
          <div>
            <h3 className="font-sans font-semibold text-warm-500 text-sm leading-tight">{client_name}</h3>
            <p className="font-serif font-light italic text-sm mt-0.5" style={{ color: '#c96081' }}>
              {service_name}
            </p>
          </div>
        </div>
        <span className={STATUS_COLORS[status]}>{STATUS_LABELS[status]}</span>
      </div>

      {/* Detalles */}
      <div className="flex flex-wrap gap-x-5 gap-y-1.5 mb-5 pl-1">
        <div className="flex items-center gap-1.5" style={{ color: '#8a6e47' }}>
          <span className="text-sm">🕐</span>
          <span className="font-sans font-light text-sm">{timeStr}</span>
        </div>
        {client_phone && (
          <div className="flex items-center gap-1.5" style={{ color: '#8a6e47' }}>
            <span className="text-sm">📱</span>
            <a
              href={`tel:${client_phone}`}
              className="font-sans font-light text-sm transition-colors hover:text-blush"
              style={{ color: '#8a6e47' }}
            >
              {client_phone}
            </a>
          </div>
        )}
      </div>

      {/* Acciones */}
      {status !== 'cancelled' && status !== 'completed' && onStatusChange && (
        <div
          className="flex gap-2 pt-4"
          style={{ borderTop: '1px solid rgba(245,232,208,0.7)' }}
        >
          {status === 'pending' && (
            <button
              onClick={() => onStatusChange(id, 'confirmed')}
              className="flex-1 font-sans font-light text-xs py-2 px-4 rounded-full transition-all duration-200"
              style={{
                background: 'linear-gradient(135deg,#f0fdf4,#dcfce7)',
                color: '#16a34a',
                border: '1px solid rgba(134,239,172,0.35)',
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 2px 10px rgba(74,222,128,0.2)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; }}
            >
              ✓ Confirmar
            </button>
          )}
          <button
            onClick={() => onStatusChange(id, 'completed')}
            className="flex-1 font-sans font-light text-xs py-2 px-4 rounded-full transition-all duration-200"
            style={{
              background: '#f5e8d0',
              color: '#a88b65',
              border: '1px solid rgba(235,220,200,0.6)',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#ecdbb8'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#f5e8d0'; }}
          >
            ✔ Completada
          </button>
          <button
            onClick={() => onStatusChange(id, 'cancelled')}
            className="font-sans font-light text-xs py-2 px-3 rounded-full transition-all duration-200"
            style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid rgba(252,165,165,0.35)' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#fee2e2'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#fef2f2'; }}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
