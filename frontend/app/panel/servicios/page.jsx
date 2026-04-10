'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../../lib/api';

function getServiceIcon(name = '') {
  const n = name.toLowerCase();
  if (n.includes('uñ') || n.includes('nail') || n.includes('manicur') || n.includes('pedicur')) return '💅';
  if (n.includes('cabello') || n.includes('corte') || n.includes('pelo') || n.includes('hair')) return '✂️';
  if (n.includes('maquill') || n.includes('makeup') || n.includes('look')) return '💄';
  if (n.includes('facial') || n.includes('limpieza') || n.includes('piel')) return '🌸';
  if (n.includes('masaje') || n.includes('spa') || n.includes('relax')) return '💆';
  if (n.includes('color') || n.includes('tinte') || n.includes('mech')) return '🎨';
  if (n.includes('ceja') || n.includes('brow') || n.includes('depil')) return '✨';
  if (n.includes('pestad') || n.includes('lash')) return '👁';
  return '⭐';
}

const EMPTY_FORM = { name: '', description: '', duration_minutes: 60, price: '', sort_order: 0 };

const S = {
  bg:        '#1a1209',
  border:    '#2a1e12',
  textMuted: '#7a6550',
  textSub:   '#4a3828',
  hover:     '#221610',
  gold:      '#f4cc6a',
  blush:     '#e0849e',
};

export default function ServiciosPage() {
  const router = useRouter();
  const [services, setServices]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [modalOpen, setModalOpen]     = useState(false);
  const [editing, setEditing]         = useState(null);
  const [form, setForm]               = useState(EMPTY_FORM);
  const [saving, setSaving]           = useState(false);
  const [error, setError]             = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) router.push('/panel/login');
  }, [router]);

  async function load() {
    setLoading(true);
    try {
      const data = await api.services.listAll();
      setServices(data);
    } catch {
      setError('No se pudieron cargar los servicios.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError('');
    setModalOpen(true);
  }

  function openEdit(service) {
    setEditing(service);
    setForm({
      name: service.name,
      description: service.description || '',
      duration_minutes: service.duration_minutes,
      price: service.price ?? '',
      sort_order: service.sort_order ?? 0,
    });
    setError('');
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditing(null);
    setError('');
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        duration_minutes: parseInt(form.duration_minutes),
        price: form.price !== '' ? parseFloat(form.price) : null,
        sort_order: parseInt(form.sort_order) || 0,
      };
      if (editing) await api.services.update(editing.id, payload);
      else         await api.services.create(payload);
      await load();
      closeModal();
    } catch (err) {
      setError(err.message || 'Error al guardar el servicio.');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(service) {
    try {
      await api.services.update(service.id, { active: !service.active });
      await load();
    } catch { /* silencioso */ }
  }

  async function handleDelete(id) {
    try {
      await api.services.delete(id);
      setConfirmDelete(null);
      await load();
    } catch { /* silencioso */ }
  }

  const active   = services.filter(s => s.active);
  const inactive = services.filter(s => !s.active);

  return (
    <div className="min-h-screen" style={{ background: '#fdfaf5' }}>
      <div className="flex h-screen overflow-hidden">

        {/* ── SIDEBAR ── */}
        <aside className="w-64 flex flex-col shrink-0" style={{ background: S.bg }}>
          <div className="p-6 pb-5" style={{ borderBottom: `1px solid ${S.border}` }}>
            <div className="flex items-center justify-center gap-2 mb-3">
              <div className="h-px flex-1" style={{ background: `linear-gradient(90deg, transparent, ${S.gold})` }} />
              <span
                className="font-sans font-light uppercase tracking-widest"
                style={{ fontSize: '0.6rem', color: S.gold, letterSpacing: '0.35em' }}
              >
                Panel
              </span>
              <div className="h-px flex-1" style={{ background: `linear-gradient(90deg, ${S.gold}, transparent)` }} />
            </div>
            <h1
              className="font-serif font-light italic text-center"
              style={{ fontSize: '1.25rem', color: '#f0e4d2' }}
            >
              Studio Élégance
            </h1>
          </div>

          <nav className="flex-1 p-4 space-y-0.5">
            <SideLabel label="Agenda" S={S} />
            <SideNavBtn href="/panel"          label="Agenda"    icon="◈" active={false} S={S} />
            <div className="pt-4">
              <SideLabel label="Configuración" S={S} />
              <SideNavBtn href="/panel/servicios" label="Servicios" icon="✦" active={true} S={S} />
            </div>
          </nav>

          <div className="p-4" style={{ borderTop: `1px solid ${S.border}` }}>
            <button
              onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); router.push('/panel/login'); }}
              className="font-sans font-light text-xs w-full text-left px-3 py-2 rounded-xl transition-all"
              style={{ color: S.textMuted }}
              onMouseEnter={e => { e.currentTarget.style.background = S.hover; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
            >
              ← Cerrar sesión
            </button>
          </div>
        </aside>

        {/* ── CONTENIDO ── */}
        <main className="flex-1 overflow-y-auto">

          {/* Header */}
          <div
            className="sticky top-0 z-10 px-8 py-5"
            style={{
              background: 'rgba(253,250,245,0.95)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              borderBottom: '1px solid rgba(235,220,200,0.5)',
              boxShadow: '0 1px 16px rgba(168,139,101,0.05)',
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2
                  className="font-serif font-light italic"
                  style={{ fontSize: '1.7rem', color: '#a88b65' }}
                >
                  Servicios
                </h2>
                <p className="font-sans font-light text-warm-300 text-xs mt-0.5 tracking-wide">
                  {active.length} activos · {inactive.length} inactivos
                </p>
              </div>
              <button onClick={openCreate} className="btn-blush flex items-center gap-2">
                <span className="text-base leading-none font-light">+</span>
                Nuevo servicio
              </button>
            </div>
          </div>

          <div className="p-8 max-w-4xl mx-auto">
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="skeleton h-20 rounded-2xl" />
                ))}
              </div>
            ) : (
              <div className="space-y-10">

                {/* Activos */}
                <section>
                  <div className="flex items-center gap-3 mb-5">
                    <h3
                      className="font-sans font-light uppercase tracking-widest"
                      style={{ fontSize: '0.62rem', color: '#c4aa88', letterSpacing: '0.28em' }}
                    >
                      Activos
                    </h3>
                    <div className="h-px flex-1" style={{ background: 'rgba(235,220,200,0.6)' }} />
                    <span
                      className="font-sans font-light text-xs rounded-full px-2.5 py-0.5"
                      style={{ background: '#f5e8d0', color: '#c4aa88' }}
                    >
                      {active.length}
                    </span>
                  </div>

                  {active.length === 0 ? (
                    <div className="card p-10 text-center">
                      <p className="font-sans font-light text-warm-300 text-sm">No hay servicios activos</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {active.map(s => (
                        <ServiceRow
                          key={s.id}
                          service={s}
                          onEdit={() => openEdit(s)}
                          onToggle={() => handleToggleActive(s)}
                          onDelete={() => setConfirmDelete(s)}
                        />
                      ))}
                    </div>
                  )}
                </section>

                {/* Inactivos */}
                {inactive.length > 0 && (
                  <section>
                    <div className="flex items-center gap-3 mb-5">
                      <h3
                        className="font-sans font-light uppercase tracking-widest"
                        style={{ fontSize: '0.62rem', color: '#d9c8b0', letterSpacing: '0.28em' }}
                      >
                        Inactivos
                      </h3>
                      <div className="h-px flex-1" style={{ background: 'rgba(235,220,200,0.4)' }} />
                      <span
                        className="font-sans font-light text-xs rounded-full px-2.5 py-0.5"
                        style={{ background: '#faf3e7', color: '#d9c8b0' }}
                      >
                        {inactive.length}
                      </span>
                    </div>
                    <div className="space-y-2.5 opacity-65">
                      {inactive.map(s => (
                        <ServiceRow
                          key={s.id}
                          service={s}
                          onEdit={() => openEdit(s)}
                          onToggle={() => handleToggleActive(s)}
                          onDelete={() => setConfirmDelete(s)}
                        />
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* ── MODAL CREAR / EDITAR ── */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(26,18,9,0.55)', backdropFilter: 'blur(6px)' }}
          onClick={closeModal}
        >
          <div className="w-full max-w-md animate-scale-in" onClick={e => e.stopPropagation()}>
            <div
              className="rounded-3xl p-8"
              style={{
                background: 'rgba(255,255,255,0.94)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.8)',
                boxShadow: '0 24px 72px rgba(26,18,9,0.2)',
              }}
            >
              <div className="flex items-center justify-between mb-7">
                <h3
                  className="font-serif font-light italic"
                  style={{ fontSize: '1.6rem', color: '#a88b65' }}
                >
                  {editing ? 'Editar servicio' : 'Nuevo servicio'}
                </h3>
                <button
                  onClick={closeModal}
                  className="w-8 h-8 flex items-center justify-center rounded-full text-xl transition-all duration-200"
                  style={{ color: '#c4aa88' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#f5e8d0'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-5">
                <FormField label="Nombre *">
                  <input
                    type="text"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Ej: Manicura semipermanente"
                    required
                    className="input-elegant"
                  />
                </FormField>

                <FormField label="Descripción">
                  <textarea
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Describe brevemente el servicio..."
                    rows={2}
                    className="input-elegant resize-none"
                  />
                </FormField>

                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Duración (min) *">
                    <input
                      type="number" min="5" max="480"
                      value={form.duration_minutes}
                      onChange={e => setForm(f => ({ ...f, duration_minutes: e.target.value }))}
                      required
                      className="input-elegant"
                    />
                  </FormField>
                  <FormField label="Precio (MXN)">
                    <input
                      type="number" min="0" step="0.01"
                      value={form.price}
                      onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                      placeholder="0.00"
                      className="input-elegant"
                    />
                  </FormField>
                </div>

                <FormField label="Orden de aparición">
                  <input
                    type="number" min="0"
                    value={form.sort_order}
                    onChange={e => setForm(f => ({ ...f, sort_order: e.target.value }))}
                    className="input-elegant"
                  />
                  <p className="font-sans font-light text-warm-200 text-xs mt-1.5">
                    Número menor aparece primero en la lista del cliente.
                  </p>
                </FormField>

                {error && (
                  <div
                    className="rounded-xl p-3.5 text-sm text-center font-sans font-light"
                    style={{ background: '#fef2f2', border: '1px solid rgba(252,165,165,0.35)', color: '#dc2626' }}
                  >
                    {error}
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={closeModal} className="btn-secondary flex-1">
                    Cancelar
                  </button>
                  <button type="submit" disabled={saving} className="btn-blush flex-1">
                    {saving ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Guardando...
                      </span>
                    ) : editing ? 'Guardar cambios' : 'Crear servicio'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL CONFIRMAR DESACTIVAR ── */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(26,18,9,0.55)', backdropFilter: 'blur(6px)' }}
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="w-full max-w-sm animate-scale-in rounded-3xl p-8 text-center"
            style={{
              background: 'rgba(255,255,255,0.94)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.8)',
              boxShadow: '0 24px 72px rgba(26,18,9,0.2)',
            }}
            onClick={e => e.stopPropagation()}
          >
            <div
              className="w-16 h-16 rounded-full mx-auto flex items-center justify-center text-2xl mb-5"
              style={{ background: '#fef2f2', border: '1px solid rgba(252,165,165,0.25)' }}
            >
              🗑
            </div>
            <h3
              className="font-serif font-light italic mb-2"
              style={{ fontSize: '1.4rem', color: '#a88b65' }}
            >
              ¿Desactivar servicio?
            </h3>
            <p className="font-sans font-light text-warm-300 text-sm mb-7 leading-relaxed">
              <span className="font-medium text-warm-500">"{confirmDelete.name}"</span> dejará de aparecer en el
              calendario del cliente. Podrás reactivarlo en cualquier momento.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="btn-secondary flex-1">
                Cancelar
              </button>
              <button
                onClick={() => handleDelete(confirmDelete.id)}
                className="flex-1 py-3 px-6 rounded-full font-sans font-light text-white text-sm transition-all"
                style={{ background: 'linear-gradient(135deg,#f87171,#dc2626)', boxShadow: '0 4px 18px rgba(220,38,38,0.28)' }}
              >
                Desactivar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Fila de servicio ── */
function ServiceRow({ service, onEdit, onToggle }) {
  return (
    <div
      className="rounded-2xl p-5 flex items-center gap-4 transition-all duration-200 group"
      style={{
        background: '#fff',
        border: '1px solid rgba(230,210,185,0.45)',
        boxShadow: '0 2px 14px rgba(168,139,101,0.05)',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = '0 6px 24px rgba(168,139,101,0.09)';
        e.currentTarget.style.borderColor = 'rgba(201,96,129,0.15)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = '0 2px 14px rgba(168,139,101,0.05)';
        e.currentTarget.style.borderColor = 'rgba(230,210,185,0.45)';
      }}
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0"
        style={{ background: 'linear-gradient(135deg,#fdfaf5,#fdf2f4)' }}
      >
        {getServiceIcon(service.name)}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-sans font-medium text-warm-500 text-sm">{service.name}</p>
          {!service.active && (
            <span
              className="font-sans font-light text-[10px] px-2 py-0.5 rounded-full"
              style={{ background: '#faf3e7', color: '#d9c8b0', border: '1px solid rgba(235,220,200,0.6)' }}
            >
              Inactivo
            </span>
          )}
        </div>
        {service.description && (
          <p className="font-sans font-light text-warm-300 text-xs mt-0.5 truncate">{service.description}</p>
        )}
        <div className="flex items-center gap-3 mt-1.5">
          <span className="font-sans font-light text-warm-300 text-xs">⏱ {service.duration_minutes} min</span>
          {service.price && (
            <span className="font-serif font-light text-sm" style={{ color: '#c9a44a' }}>
              ${parseFloat(service.price).toFixed(0)} MXN
            </span>
          )}
        </div>
      </div>

      {/* Acciones — visibles en hover */}
      <div className="flex items-center gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <ActionBtn onClick={onEdit} title="Editar" bg="#faf3e7" color="#a88b65">✎</ActionBtn>
        <ActionBtn
          onClick={onToggle}
          title={service.active ? 'Desactivar' : 'Activar'}
          bg={service.active ? '#fef2f2' : '#f0fdf4'}
          color={service.active ? '#ef4444' : '#16a34a'}
        >
          {service.active ? '◯' : '●'}
        </ActionBtn>
      </div>

      <div
        className="font-mono text-xs shrink-0 w-6 text-center font-light"
        style={{ color: '#d9c8b0' }}
      >
        {service.sort_order ?? 0}
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label
        className="block mb-2"
        style={{
          fontFamily: 'var(--font-lato)',
          fontSize: '0.65rem',
          fontWeight: 400,
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          color: '#c4aa88',
        }}
      >
        {label}
      </label>
      {children}
    </div>
  );
}

function ActionBtn({ onClick, title, bg, color, children }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-all active:scale-95"
      style={{ background: bg, color }}
      onMouseEnter={e => { e.currentTarget.style.opacity = '0.75'; }}
      onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
    >
      {children}
    </button>
  );
}

function SideLabel({ label, S }) {
  return (
    <p
      className="font-sans font-light uppercase tracking-widest px-3 mb-2 mt-1"
      style={{ fontSize: '0.58rem', color: S.textSub, letterSpacing: '0.28em' }}
    >
      {label}
    </p>
  );
}

function SideNavBtn({ href, label, icon, active, S }) {
  const router = useRouter();
  return (
    <button
      onClick={() => router.push(href)}
      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-sans font-light text-sm transition-all duration-200 mb-0.5"
      style={
        active
          ? { background: 'linear-gradient(135deg,rgba(201,96,129,0.14),rgba(201,96,129,0.07))', color: S.blush, borderLeft: `2px solid ${S.blush}` }
          : { color: S.textMuted }
      }
      onMouseEnter={e => { if (!active) e.currentTarget.style.background = S.hover; }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
    >
      <span style={{ fontSize: '0.7rem', color: active ? S.blush : S.textMuted }}>{icon}</span>
      {label}
    </button>
  );
}
