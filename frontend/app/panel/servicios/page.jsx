'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../../lib/api';

const BUSINESS_NAME = process.env.NEXT_PUBLIC_BUSINESS_NAME || 'Studio Élégance';

const C = {
  accent:     '#c96081',
  accentSoft: 'rgba(201,96,129,0.1)',
  textPrimary:'#1a1a1a',
  textSecond: '#6b7280',
  textMuted:  '#9ca3af',
  border:     '#f0f0f0',
  navHover:   '#fafafa',
  navActive:  '#fdf2f4',
};

const EMPTY_FORM = { name: '', description: '', duration_minutes: 60, price: '', sort_order: 0 };

export default function ServiciosPage() {
  const router = useRouter();
  const [services, setServices]           = useState([]);
  const [loading, setLoading]             = useState(true);
  const [user, setUser]                   = useState(null);
  const [menuOpen, setMenuOpen]           = useState(false);
  const [modalOpen, setModalOpen]         = useState(false);
  const [editing, setEditing]             = useState(null);
  const [form, setForm]                   = useState(EMPTY_FORM);
  const [saving, setSaving]               = useState(false);
  const [error, setError]                 = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => {
    const token    = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token) router.push('/panel/login');
    if (userData) setUser(JSON.parse(userData));
  }, [router]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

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
      name:             service.name,
      description:      service.description || '',
      duration_minutes: service.duration_minutes,
      price:            service.price ?? '',
      sort_order:       service.sort_order ?? 0,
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
        name:             form.name.trim(),
        description:      form.description.trim() || null,
        duration_minutes: parseInt(form.duration_minutes),
        price:            form.price !== '' ? parseFloat(form.price) : null,
        sort_order:       parseInt(form.sort_order) || 0,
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

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/panel/login');
  }

  const active   = services.filter(s => s.active);
  const inactive = services.filter(s => !s.active);

  return (
    <div className="min-h-screen" style={{ background: '#f7f7f8' }}>

      {/* ══════════════════════════════════════════
          HEADER
      ══════════════════════════════════════════ */}
      <header
        className="fixed top-0 left-0 right-0 z-50 flex items-center gap-4 px-5 md:px-7"
        style={{
          height: '60px',
          background: '#ffffff',
          borderBottom: `1px solid ${C.border}`,
          boxShadow: '0 1px 12px rgba(0,0,0,0.07)',
        }}
      >
        {/* Hamburguesa */}
        <button
          onClick={() => setMenuOpen(v => !v)}
          className="relative w-10 h-10 flex flex-col items-center justify-center rounded-xl focus:outline-none shrink-0"
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          style={{
            background: menuOpen ? C.accentSoft : 'transparent',
            transition: 'background 0.25s ease',
          }}
          onMouseEnter={e => { if (!menuOpen) e.currentTarget.style.background = '#f5f5f5'; }}
          onMouseLeave={e => { if (!menuOpen) e.currentTarget.style.background = 'transparent'; }}
        >
          <span className="block absolute" style={{
            width: '18px', height: '1.5px', borderRadius: '2px',
            background: menuOpen ? C.accent : '#374151',
            transform: menuOpen ? 'translateY(0) rotate(45deg)' : 'translateY(-5px)',
            transition: 'transform 0.38s cubic-bezier(0.77,0,0.175,1), background 0.25s ease',
          }}/>
          <span className="block absolute" style={{
            width: menuOpen ? '9px' : '18px', height: '1.5px', borderRadius: '2px',
            background: menuOpen ? C.accent : '#374151',
            opacity: menuOpen ? 0 : 1,
            transition: 'width 0.28s ease, opacity 0.22s ease, background 0.25s ease',
          }}/>
          <span className="block absolute" style={{
            width: '18px', height: '1.5px', borderRadius: '2px',
            background: menuOpen ? C.accent : '#374151',
            transform: menuOpen ? 'translateY(0) rotate(-45deg)' : 'translateY(5px)',
            transition: 'transform 0.38s cubic-bezier(0.77,0,0.175,1), background 0.25s ease',
          }}/>
        </button>

        {/* Logo */}
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(135deg, #f9e09a, #c96081)' }}
          >
            <span style={{ fontSize: '0.7rem' }}>✦</span>
          </div>
          <h1
            className="font-serif font-light italic truncate"
            style={{ fontSize: 'clamp(0.95rem, 2.5vw, 1.15rem)', color: C.textPrimary }}
          >
            {BUSINESS_NAME}
          </h1>
        </div>

        {/* Badge */}
        <span
          className="font-sans font-light text-xs px-3 py-1 rounded-full hidden sm:inline-flex shrink-0"
          style={{ background: C.accentSoft, color: C.accent }}
        >
          Servicios
        </span>
      </header>

      {/* ══════════════════════════════════════════
          OVERLAY
      ══════════════════════════════════════════ */}
      <div
        className="fixed inset-0 z-40"
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
        style={{
          background: 'rgba(15,15,15,0.4)',
          backdropFilter:       menuOpen ? 'blur(3px)' : 'blur(0px)',
          WebkitBackdropFilter: menuOpen ? 'blur(3px)' : 'blur(0px)',
          opacity:       menuOpen ? 1 : 0,
          pointerEvents: menuOpen ? 'auto' : 'none',
          transition: 'opacity 0.35s ease, backdrop-filter 0.35s ease',
        }}
      />

      {/* ══════════════════════════════════════════
          PANEL DE MENÚ
      ══════════════════════════════════════════ */}
      <aside
        className="fixed top-0 left-0 bottom-0 z-50 flex flex-col"
        style={{
          width: 'clamp(260px, 28vw, 290px)',
          background: '#ffffff',
          borderRight: `1px solid ${C.border}`,
          boxShadow: menuOpen ? '6px 0 40px rgba(0,0,0,0.1)' : 'none',
          transform:  menuOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.46s cubic-bezier(0.77,0,0.175,1), box-shadow 0.46s ease',
        }}
      >
        {/* Cabecera del panel */}
        <div
          className="flex items-center justify-between px-5 shrink-0"
          style={{ height: '60px', borderBottom: `1px solid ${C.border}` }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #f9e09a, #c96081)' }}
            >
              <span style={{ fontSize: '0.6rem' }}>✦</span>
            </div>
            <span className="font-sans font-medium text-sm" style={{ color: C.textPrimary }}>
              Menú
            </span>
          </div>
          <button
            onClick={() => setMenuOpen(false)}
            className="w-7 h-7 flex items-center justify-center rounded-lg"
            style={{ background: '#f5f5f5', transition: 'background 0.2s ease' }}
            onMouseEnter={e => { e.currentTarget.style.background = C.accentSoft; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#f5f5f5'; }}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <line x1="1" y1="1" x2="9" y2="9" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="9" y1="1" x2="1" y2="9" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* Navegación */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          <MenuSection label="Principal" open={menuOpen} delay={80} C={C} />
          <MenuBtn open={menuOpen} delay={120} active={false} C={C}
            onClick={() => { router.push('/panel'); setMenuOpen(false); }}
            icon={
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <rect x="3" y="4" width="18" height="18" rx="3"/>
                <line x1="3" y1="9" x2="21" y2="9"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
              </svg>
            }
            label="Agenda"
          />

          <div className="pt-3">
            <MenuSection label="Análisis" open={menuOpen} delay={160} C={C} />
            <MenuBtn open={menuOpen} delay={200} active={false} C={C}
              onClick={() => { router.push('/panel'); setMenuOpen(false); }}
              icon={
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <line x1="18" y1="20" x2="18" y2="10"/>
                  <line x1="12" y1="20" x2="12" y2="4"/>
                  <line x1="6"  y1="20" x2="6"  y2="14"/>
                </svg>
              }
              label="Estadísticas"
            />
          </div>

          <div className="pt-3">
            <MenuSection label="Configuración" open={menuOpen} delay={240} C={C} />
            <MenuBtn open={menuOpen} delay={280} active={true} C={C}
              onClick={() => setMenuOpen(false)}
              icon={
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <circle cx="12" cy="12" r="3"/>
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/>
                </svg>
              }
              label="Servicios"
            />
          </div>

          <div className="pt-3">
            <MenuSection label="Acciones" open={menuOpen} delay={320} C={C} />
            <MenuBtn open={menuOpen} delay={360} active={false} C={C}
              onClick={() => { router.push('/panel'); setMenuOpen(false); }}
              icon={
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <circle cx="12" cy="12" r="9"/>
                  <line x1="9" y1="9" x2="15" y2="15"/>
                  <line x1="15" y1="9" x2="9" y2="15"/>
                </svg>
              }
              label="Bloquear horario"
            />
          </div>
        </nav>

        {/* Separador */}
        <div style={{ height: '1px', background: C.border, margin: '0 16px' }} />

        {/* Perfil de usuario */}
        <div className="p-4 flex items-center gap-3 shrink-0"
          style={{
            transform:  menuOpen ? 'translateY(0)' : 'translateY(12px)',
            opacity:    menuOpen ? 1 : 0,
            transition: 'transform 0.42s ease 400ms, opacity 0.38s ease 400ms',
          }}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center font-sans font-medium text-sm shrink-0"
            style={{ background: 'linear-gradient(135deg, #fde68a, #f9a8d4)', color: '#7c3aed' }}>
            {(user?.name || 'U')[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-sans font-medium text-sm truncate" style={{ color: C.textPrimary }}>{user?.name}</p>
            <p className="font-sans text-xs truncate" style={{ color: C.textMuted }}>{user?.email}</p>
          </div>
          <button onClick={logout}
            className="font-sans text-xs shrink-0 px-2.5 py-1 rounded-lg"
            style={{ color: C.textSecond, background: '#f5f5f5', transition: 'background 0.2s ease, color 0.2s ease' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#fee2e2'; e.currentTarget.style.color = '#dc2626'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#f5f5f5'; e.currentTarget.style.color = C.textSecond; }}>
            Salir
          </button>
        </div>
      </aside>

      {/* ══════════════════════════════════════════
          CONTENIDO
      ══════════════════════════════════════════ */}
      <main className="pt-[60px] min-h-screen">

        {/* Sub-header */}
        <div
          className="sticky top-[60px] z-30 px-5 md:px-8 py-4"
          style={{
            background: 'rgba(247,247,248,0.97)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid #ececec',
            boxShadow: '0 1px 8px rgba(0,0,0,0.04)',
          }}
        >
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <div>
              <h2
                className="font-serif font-light italic"
                style={{ fontSize: '1.4rem', color: '#1a1a1a' }}
              >
                Servicios
              </h2>
              <p className="font-sans text-xs mt-0.5" style={{ color: C.textMuted }}>
                {active.length} activos · {inactive.length} inactivos
              </p>
            </div>
            <button
              onClick={openCreate}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full font-sans text-sm font-medium text-white transition-all duration-200"
              style={{
                background: 'linear-gradient(135deg, #e0849e, #c96081)',
                boxShadow: '0 4px 16px rgba(201,96,129,0.3)',
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 6px 22px rgba(201,96,129,0.45)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 4px 16px rgba(201,96,129,0.3)'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              <span style={{ fontSize: '1.1rem', lineHeight: 1, fontWeight: 300 }}>+</span>
              Nuevo servicio
            </button>
          </div>
        </div>

        {/* Lista */}
        <div className="p-5 md:p-8 max-w-4xl mx-auto">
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
                <div className="flex items-center gap-3 mb-4">
                  <h3
                    className="font-sans font-medium uppercase"
                    style={{ fontSize: '0.62rem', color: C.textMuted, letterSpacing: '0.14em' }}
                  >
                    Activos
                  </h3>
                  <div className="h-px flex-1" style={{ background: '#ececec' }} />
                  <span
                    className="font-sans text-xs rounded-full px-2.5 py-0.5"
                    style={{ background: C.accentSoft, color: C.accent }}
                  >
                    {active.length}
                  </span>
                </div>
                {active.length === 0 ? (
                  <div
                    className="rounded-2xl p-10 text-center"
                    style={{ background: 'white', border: '1px solid #f0f0f0' }}
                  >
                    <p className="font-sans text-sm" style={{ color: C.textMuted }}>
                      No hay servicios activos
                    </p>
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
                        C={C}
                      />
                    ))}
                  </div>
                )}
              </section>

              {/* Inactivos */}
              {inactive.length > 0 && (
                <section>
                  <div className="flex items-center gap-3 mb-4">
                    <h3
                      className="font-sans font-medium uppercase"
                      style={{ fontSize: '0.62rem', color: '#c4b8ae', letterSpacing: '0.14em' }}
                    >
                      Inactivos
                    </h3>
                    <div className="h-px flex-1" style={{ background: '#ececec' }} />
                    <span
                      className="font-sans text-xs rounded-full px-2.5 py-0.5"
                      style={{ background: '#f5f5f5', color: C.textMuted }}
                    >
                      {inactive.length}
                    </span>
                  </div>
                  <div className="space-y-2.5 opacity-60">
                    {inactive.map(s => (
                      <ServiceRow
                        key={s.id}
                        service={s}
                        onEdit={() => openEdit(s)}
                        onToggle={() => handleToggleActive(s)}
                        onDelete={() => setConfirmDelete(s)}
                        C={C}
                      />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </main>

      {/* ══════════════════════════════════════════
          MODAL CREAR / EDITAR
      ══════════════════════════════════════════ */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(15,15,15,0.5)', backdropFilter: 'blur(6px)' }}
          onClick={closeModal}
        >
          <div className="w-full max-w-md animate-scale-in" onClick={e => e.stopPropagation()}>
            <div
              className="rounded-3xl p-8"
              style={{
                background: 'white',
                border: '1px solid #f0f0f0',
                boxShadow: '0 24px 72px rgba(0,0,0,0.15)',
              }}
            >
              <div className="flex items-center justify-between mb-7">
                <h3
                  className="font-serif font-light italic"
                  style={{ fontSize: '1.5rem', color: '#1a1a1a' }}
                >
                  {editing ? 'Editar servicio' : 'Nuevo servicio'}
                </h3>
                <button
                  onClick={closeModal}
                  className="w-8 h-8 flex items-center justify-center rounded-full text-xl transition-all duration-200"
                  style={{ color: C.textMuted, background: '#f5f5f5' }}
                  onMouseEnter={e => { e.currentTarget.style.background = C.accentSoft; e.currentTarget.style.color = C.accent; }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#f5f5f5'; e.currentTarget.style.color = C.textMuted; }}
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
                  <p className="font-sans text-xs mt-1.5" style={{ color: C.textMuted }}>
                    Número menor aparece primero en la lista del cliente.
                  </p>
                </FormField>

                {error && (
                  <div
                    className="rounded-xl p-3.5 text-sm text-center font-sans"
                    style={{ background: '#fef2f2', border: '1px solid rgba(252,165,165,0.35)', color: '#dc2626' }}
                  >
                    {error}
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 py-3 px-6 rounded-full font-sans text-sm border transition-all duration-200"
                    style={{ borderColor: '#e5e7eb', color: C.textSecond }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = C.accent; e.currentTarget.style.color = C.accent; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.color = C.textSecond; }}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 py-3 px-6 rounded-full font-sans text-sm font-medium text-white transition-all duration-200"
                    style={{
                      background: 'linear-gradient(135deg, #e0849e, #c96081)',
                      boxShadow: '0 4px 16px rgba(201,96,129,0.3)',
                      opacity: saving ? 0.7 : 1,
                    }}
                  >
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

      {/* ══════════════════════════════════════════
          MODAL CONFIRMAR DESACTIVAR
      ══════════════════════════════════════════ */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(15,15,15,0.5)', backdropFilter: 'blur(6px)' }}
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="w-full max-w-sm animate-scale-in rounded-3xl p-8 text-center"
            style={{ background: 'white', border: '1px solid #f0f0f0', boxShadow: '0 24px 72px rgba(0,0,0,0.15)' }}
            onClick={e => e.stopPropagation()}
          >
            <div
              className="w-14 h-14 rounded-full mx-auto flex items-center justify-center text-2xl mb-5"
              style={{ background: '#fef2f2' }}
            >
              🗑
            </div>
            <h3
              className="font-serif font-light italic mb-2"
              style={{ fontSize: '1.3rem', color: '#1a1a1a' }}
            >
              ¿Desactivar servicio?
            </h3>
            <p className="font-sans text-sm mb-7 leading-relaxed" style={{ color: C.textSecond }}>
              <span className="font-medium" style={{ color: C.textPrimary }}>"{confirmDelete.name}"</span> dejará
              de aparecer para los clientes. Puedes reactivarlo en cualquier momento.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 py-2.5 px-4 rounded-full font-sans text-sm border transition-all"
                style={{ borderColor: '#e5e7eb', color: C.textSecond }}
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDelete(confirmDelete.id)}
                className="flex-1 py-2.5 px-4 rounded-full font-sans text-sm font-medium text-white transition-all"
                style={{ background: 'linear-gradient(135deg,#f87171,#dc2626)', boxShadow: '0 4px 14px rgba(220,38,38,0.25)' }}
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
function ServiceRow({ service, onEdit, onToggle, C }) {
  return (
    <div
      className="rounded-2xl p-5 flex items-center gap-4 group transition-all duration-200"
      style={{ background: 'white', border: '1px solid #f0f0f0', boxShadow: '0 1px 8px rgba(0,0,0,0.04)' }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.07)'; e.currentTarget.style.borderColor = 'rgba(201,96,129,0.15)'; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 1px 8px rgba(0,0,0,0.04)'; e.currentTarget.style.borderColor = '#f0f0f0'; }}
    >
      {/* Icono */}
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center text-lg shrink-0"
        style={{ background: 'linear-gradient(135deg, #fdf2f4, #fdfaf5)' }}
      >
        🌸
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-sans font-medium text-sm" style={{ color: C.textPrimary }}>
            {service.name}
          </p>
          {!service.active && (
            <span
              className="font-sans text-[10px] px-2 py-0.5 rounded-full"
              style={{ background: '#f5f5f5', color: C.textMuted }}
            >
              Inactivo
            </span>
          )}
        </div>
        {service.description && (
          <p className="font-sans text-xs mt-0.5 truncate" style={{ color: C.textMuted }}>
            {service.description}
          </p>
        )}
        <div className="flex items-center gap-3 mt-1.5">
          <span className="font-sans text-xs" style={{ color: C.textMuted }}>
            ⏱ {service.duration_minutes} min
          </span>
          {service.price > 0 && (
            <span className="font-sans font-medium text-xs" style={{ color: '#d4a843' }}>
              ${parseFloat(service.price).toFixed(0)} MXN
            </span>
          )}
        </div>
      </div>

      {/* Acciones */}
      <div className="flex items-center gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <ActionBtn onClick={onEdit} title="Editar" bg="#f5f5f5" color={C.textSecond} hoverBg="#fdf2f4" hoverColor={C.accent}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </ActionBtn>
        <ActionBtn
          onClick={onToggle}
          title={service.active ? 'Desactivar' : 'Activar'}
          bg="#f5f5f5"
          color={C.textSecond}
          hoverBg={service.active ? '#fee2e2' : '#dcfce7'}
          hoverColor={service.active ? '#dc2626' : '#16a34a'}
        >
          {service.active ? (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="9"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/>
            </svg>
          ) : (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="9"/><polyline points="9 12 11 14 15 10"/>
            </svg>
          )}
        </ActionBtn>
      </div>

      {/* Orden */}
      <div
        className="font-mono text-xs shrink-0 w-6 text-center"
        style={{ color: '#d1d5db' }}
      >
        {service.sort_order ?? 0}
      </div>
    </div>
  );
}

/* ── Auxiliares ── */
function FormField({ label, children }) {
  return (
    <div>
      <label
        className="block mb-2 font-sans font-medium uppercase"
        style={{ fontSize: '0.62rem', letterSpacing: '0.14em', color: '#9ca3af' }}
      >
        {label}
      </label>
      {children}
    </div>
  );
}

function ActionBtn({ onClick, title, bg, color, hoverBg, hoverColor, children }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 active:scale-95"
      style={{ background: bg, color }}
      onMouseEnter={e => { e.currentTarget.style.background = hoverBg; e.currentTarget.style.color = hoverColor; }}
      onMouseLeave={e => { e.currentTarget.style.background = bg; e.currentTarget.style.color = color; }}
    >
      {children}
    </button>
  );
}

function MenuSection({ label, open, delay, C }) {
  return (
    <p
      className="font-sans font-medium uppercase px-3 mb-1 mt-1"
      style={{
        fontSize: '0.62rem', letterSpacing: '0.12em', color: C.textMuted,
        transform:  open ? 'translateX(0)' : 'translateX(-14px)',
        opacity:    open ? 1 : 0,
        transition: `transform 0.38s ease ${delay}ms, opacity 0.34s ease ${delay}ms`,
      }}
    >
      {label}
    </p>
  );
}

function MenuBtn({ active, open, delay, onClick, icon, label, C }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-sans text-sm mb-0.5"
      style={{
        background: active ? C.navActive    : 'transparent',
        color:      active ? C.accent       : C.textSecond,
        fontWeight: active ? '500'          : '400',
        borderLeft: active ? `2px solid ${C.accent}` : '2px solid transparent',
        transform:  open ? 'translateX(0)' : 'translateX(-14px)',
        opacity:    open ? 1 : 0,
        transition: `transform 0.42s cubic-bezier(0.22,1,0.36,1) ${delay}ms,
                     opacity 0.38s ease ${delay}ms, background 0.2s ease, color 0.2s ease`,
      }}
      onMouseEnter={e => { if (!active) { e.currentTarget.style.background = C.navHover; e.currentTarget.style.color = C.textPrimary; } }}
      onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.textSecond; } }}
    >
      <span style={{ color: active ? C.accent : C.textMuted, display: 'flex' }}>{icon}</span>
      {label}
    </button>
  );
}
