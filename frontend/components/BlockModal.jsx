'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { api } from '../lib/api';

export default function BlockModal({ defaultDate, onClose, onCreated }) {
  const today = format(defaultDate || new Date(), 'yyyy-MM-dd');
  const [startDate, setStartDate] = useState(today);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime]     = useState('19:00');
  const [reason, setReason]       = useState('');
  const [allDay, setAllDay]       = useState(true);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const starts = allDay ? `${startDate}T00:00:00` : `${startDate}T${startTime}:00`;
      const ends   = allDay ? `${startDate}T23:59:59` : `${startDate}T${endTime}:00`;
      await api.blocks.create({ starts_at: starts, ends_at: ends, reason });
      onCreated?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Error al crear el bloqueo');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(26,18,9,0.5)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm animate-scale-in rounded-3xl p-8"
        style={{
          background: 'rgba(255,255,255,0.94)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.8)',
          boxShadow: '0 24px 72px rgba(26,18,9,0.2)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Encabezado */}
        <div className="flex items-center justify-between mb-7">
          <h2
            className="font-serif font-light italic"
            style={{ fontSize: '1.6rem', color: '#a88b65' }}
          >
            Bloquear horario
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-xl transition-all duration-200"
            style={{ color: '#c4aa88' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#f5e8d0'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Fecha */}
          <div>
            <label className="block mb-2" style={labelStyle}>Fecha</label>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              min={format(new Date(), 'yyyy-MM-dd')}
              required
              className="input-elegant"
            />
          </div>

          {/* Checkbox día completo */}
          <label className="flex items-center gap-3 cursor-pointer group">
            <div
              className="w-5 h-5 rounded flex items-center justify-center shrink-0 transition-all duration-200"
              style={{
                background: allDay ? 'linear-gradient(135deg,#e0849e,#c96081)' : '#fff',
                border: allDay ? 'none' : '1.5px solid #ecdbb8',
                boxShadow: allDay ? '0 2px 8px rgba(201,96,129,0.3)' : 'none',
              }}
              onClick={() => setAllDay(v => !v)}
            >
              {allDay && <span style={{ color: '#fff', fontSize: '0.7rem' }}>✓</span>}
            </div>
            <span className="font-sans font-light text-warm-400 text-sm">Día completo</span>
          </label>

          {/* Horas (si no es día completo) */}
          {!allDay && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block mb-2" style={labelStyle}>Desde</label>
                <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="input-elegant" />
              </div>
              <div>
                <label className="block mb-2" style={labelStyle}>Hasta</label>
                <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="input-elegant" />
              </div>
            </div>
          )}

          {/* Motivo */}
          <div>
            <label className="block mb-2" style={labelStyle}>Motivo (opcional)</label>
            <input
              type="text"
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="Ej: Día libre, vacaciones..."
              className="input-elegant"
            />
          </div>

          {error && (
            <div
              className="rounded-xl p-3.5 text-sm font-sans font-light"
              style={{ background: '#fef2f2', border: '1px solid rgba(252,165,165,0.35)', color: '#dc2626' }}
            >
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="btn-blush flex-1">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Guardando...
                </span>
              ) : 'Bloquear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const labelStyle = {
  fontFamily: 'var(--font-lato)',
  fontSize: '0.65rem',
  fontWeight: 400,
  letterSpacing: '0.2em',
  textTransform: 'uppercase',
  color: '#c4aa88',
};
