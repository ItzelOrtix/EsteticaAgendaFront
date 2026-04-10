'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  format, addDays, subDays, addMonths, subMonths, addYears, subYears,
  startOfMonth, endOfMonth, eachDayOfInterval, startOfWeek,
  isSameDay, isSameMonth, parseISO, isToday, startOfToday, getDay, getMonth,
} from 'date-fns';
import { es } from 'date-fns/locale';
import { io as socketIO } from 'socket.io-client';
import { api } from '../../lib/api';
import AppointmentCard from '../../components/AppointmentCard';
import BlockModal from '../../components/BlockModal';
import NotificationToast from '../../components/NotificationToast';
import StatsView from '../../components/StatsView';

const SOCKET_URL    = process.env.NEXT_PUBLIC_SOCKET_URL    || 'http://localhost:4000';
const BUSINESS_NAME = process.env.NEXT_PUBLIC_BUSINESS_NAME || 'Studio Élégance';

const C = {
  accent:     '#c96081',
  accentSoft: 'rgba(201,96,129,0.1)',
  gold:       '#d4a843',
  textPrimary:'#1a1a1a',
  textSecond: '#6b7280',
  textMuted:  '#9ca3af',
  border:     '#f0f0f0',
  contentBg:  '#f7f7f8',
  panelBg:    '#ffffff',
  panelBdr:   '#f0f0f0',
  navActive:  '#fdf2f4',
  navHover:   '#fafafa',
};

const STATUS_COLORS = {
  confirmed: '#10b981',
  pending:   '#f59e0b',
  completed: '#6366f1',
  cancelled: '#ef4444',
};

const WEEK_DAYS = ['Lu','Ma','Mi','Ju','Vi','Sá','Do'];
const MONTHS_ES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

export default function PanelPage() {
  const router = useRouter();
  const [user, setUser]                     = useState(null);
  const [menuOpen, setMenuOpen]             = useState(false);
  const [view, setView]                     = useState('month');   // 'month' | 'day' | 'year' | 'stats'
  const [currentDate, setCurrentDate]       = useState(startOfToday());
  const [appointments, setAppointments]     = useState([]);
  const [loading, setLoading]               = useState(true);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [notifications, setNotifications]  = useState([]);
  const [filter, setFilter]                = useState('all');
  const socketRef  = useRef(null);
  const notifIdRef = useRef(0);

  useEffect(() => {
    const token    = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token) { router.push('/panel/login'); return; }
    if (userData) setUser(JSON.parse(userData));
  }, [router]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  function addNotification(icon, title, message) {
    const id = ++notifIdRef.current;
    setNotifications(prev => [...prev, { id, icon, title, message }]);
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 6000);
  }
  function dismissNotification(id) {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }

  useEffect(() => {
    const socket = socketIO(SOCKET_URL, { transports: ['websocket'] });
    socketRef.current = socket;
    socket.on('appointment:new', (appt) => {
      setAppointments(prev => prev.find(a => a.id === appt.id) ? prev : [appt, ...prev]);
      addNotification('💅', 'Nueva cita', `${appt.client_name} — ${appt.service_name}`);
    });
    socket.on('appointment:updated', (appt) => {
      setAppointments(prev => prev.map(a => a.id === appt.id ? appt : a));
      if (appt.status === 'confirmed')
        addNotification('✅', 'Cita confirmada', `${appt.client_name} confirmó su cita`);
      else if (appt.status === 'cancelled')
        addNotification('❌', 'Cita cancelada', `${appt.client_name} canceló su cita`);
    });
    socket.on('appointment:cancelled', (appt) => {
      setAppointments(prev => prev.map(a => a.id === appt.id ? { ...a, status: 'cancelled' } : a));
      addNotification('❌', 'Cancelación', `${appt.client_name} canceló por recordatorio`);
    });
    return () => socket.disconnect();
  }, []);

  const loadAppointments = useCallback(async () => {
    if (view === 'stats') return;
    setLoading(true);
    try {
      const apiView = view === 'year' ? 'year' : view === 'month' ? 'month' : 'day';
      const data = await api.appointments.list(apiView, format(currentDate, 'yyyy-MM-dd'));
      setAppointments(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error cargando citas:', err);
    } finally {
      setLoading(false);
    }
  }, [view, currentDate]);

  useEffect(() => { loadAppointments(); }, [loadAppointments]);

  async function handleStatusChange(id, newStatus) {
    try {
      await api.appointments.updateStatus(id, newStatus);
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
    } catch (err) {
      console.error(err);
    }
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/panel/login');
  }

  /* Navegación */
  function prev() {
    if (view === 'day')   setCurrentDate(d => subDays(d, 1));
    if (view === 'month') setCurrentDate(d => subMonths(d, 1));
    if (view === 'year')  setCurrentDate(d => subYears(d, 1));
  }
  function next() {
    if (view === 'day')   setCurrentDate(d => addDays(d, 1));
    if (view === 'month') setCurrentDate(d => addMonths(d, 1));
    if (view === 'year')  setCurrentDate(d => addYears(d, 1));
  }

  const dateTitle =
    view === 'day'   ? format(currentDate, "EEEE d 'de' MMMM, yyyy", { locale: es }) :
    view === 'month' ? format(currentDate, 'MMMM yyyy', { locale: es }) :
    view === 'year'  ? format(currentDate, 'yyyy') : '';

  /* Filtrado para vista de día */
  const filteredAppts = filter === 'all'
    ? appointments
    : appointments.filter(a => a.status === filter);

  /* Citas por día (para el calendario mensual) */
  function getApptForDay(day) {
    return appointments.filter(a => isSameDay(parseISO(a.starts_at), day));
  }

  /* Badge label */
  const badgeLabel =
    view === 'day' ? 'Vista de día' :
    view === 'month' ? 'Agenda mensual' :
    view === 'year' ? 'Vista anual' : 'Estadísticas';

  return (
    <div className="min-h-screen" style={{ background: C.contentBg }}>
      <NotificationToast notifications={notifications} onDismiss={dismissNotification} />

      {/* ════════════════���═════════════════════════
          HEADER
      ══════════════════════════════════════════ */}
      <header
        className="fixed top-0 left-0 right-0 z-50 flex items-center gap-4 px-5 md:px-7"
        style={{ height: '60px', background: '#ffffff', borderBottom: `1px solid ${C.border}`, boxShadow: '0 1px 12px rgba(0,0,0,0.07)' }}
      >
        <HamburgerBtn open={menuOpen} onClick={() => setMenuOpen(v => !v)} C={C} />

        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(135deg, #f9e09a, #c96081)' }}>
            <span style={{ fontSize: '0.7rem' }}>✦</span>
          </div>
          <h1 className="font-serif font-light italic truncate"
            style={{ fontSize: 'clamp(0.95rem, 2.5vw, 1.15rem)', color: C.textPrimary }}>
            {BUSINESS_NAME}
          </h1>
        </div>

        <span className="font-sans font-light text-xs px-3 py-1 rounded-full hidden sm:inline-flex shrink-0"
          style={{ background: C.accentSoft, color: C.accent }}>
          {badgeLabel}
        </span>
      </header>

      {/* Overlay */}
      <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} aria-hidden="true"
        style={{
          background: 'rgba(15,15,15,0.4)',
          backdropFilter: menuOpen ? 'blur(3px)' : 'blur(0px)',
          WebkitBackdropFilter: menuOpen ? 'blur(3px)' : 'blur(0px)',
          opacity: menuOpen ? 1 : 0, pointerEvents: menuOpen ? 'auto' : 'none',
          transition: 'opacity 0.35s ease, backdrop-filter 0.35s ease',
        }}
      />

      {/* ══════════════════════════════════════════
          PANEL MENÚ
      ══════════════════════════════════════════ */}
      <aside className="fixed top-0 left-0 bottom-0 z-50 flex flex-col"
        style={{
          width: 'clamp(260px, 28vw, 290px)', background: C.panelBg,
          borderRight: `1px solid ${C.panelBdr}`,
          boxShadow: menuOpen ? '6px 0 40px rgba(0,0,0,0.1)' : 'none',
          transform: menuOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.46s cubic-bezier(0.77,0,0.175,1), box-shadow 0.46s ease',
        }}
      >
        <div className="flex items-center justify-between px-5 shrink-0"
          style={{ height: '60px', borderBottom: `1px solid ${C.panelBdr}` }}>
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-md flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #f9e09a, #c96081)' }}>
              <span style={{ fontSize: '0.6rem' }}>✦</span>
            </div>
            <span className="font-sans font-medium text-sm" style={{ color: C.textPrimary }}>Menú</span>
          </div>
          <button onClick={() => setMenuOpen(false)}
            className="w-7 h-7 flex items-center justify-center rounded-lg"
            style={{ background: '#f5f5f5', transition: 'background 0.2s ease' }}
            onMouseEnter={e => { e.currentTarget.style.background = C.accentSoft; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#f5f5f5'; }}>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <line x1="1" y1="1" x2="9" y2="9" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="9" y1="1" x2="1"  y2="9" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          <MenuSection label="Principal" open={menuOpen} delay={80} C={C} />
          <MenuBtn active={view === 'month' || view === 'day' || view === 'year'} open={menuOpen} delay={120} C={C}
            onClick={() => { setView('month'); setCurrentDate(startOfToday()); setMenuOpen(false); }}
            icon={
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <rect x="3" y="4" width="18" height="18" rx="3"/>
                <line x1="3" y1="9" x2="21" y2="9"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
              </svg>
            } label="Agenda" />

          <div className="pt-3">
            <MenuSection label="Análisis" open={menuOpen} delay={160} C={C} />
            <MenuBtn active={view === 'stats'} open={menuOpen} delay={200} C={C}
              onClick={() => { setView('stats'); setMenuOpen(false); }}
              icon={
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <line x1="18" y1="20" x2="18" y2="10"/>
                  <line x1="12" y1="20" x2="12" y2="4"/>
                  <line x1="6"  y1="20" x2="6"  y2="14"/>
                </svg>
              } label="Estadísticas" />
          </div>

          <div className="pt-3">
            <MenuSection label="Configuración" open={menuOpen} delay={240} C={C} />
            <MenuBtn active={false} open={menuOpen} delay={280} C={C}
              onClick={() => { router.push('/panel/servicios'); setMenuOpen(false); }}
              icon={
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <circle cx="12" cy="12" r="3"/>
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/>
                </svg>
              } label="Servicios" />
          </div>

          <div className="pt-3">
            <MenuSection label="Acciones" open={menuOpen} delay={320} C={C} />
            <MenuBtn active={false} open={menuOpen} delay={360} C={C}
              onClick={() => { setShowBlockModal(true); setMenuOpen(false); }}
              icon={
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <circle cx="12" cy="12" r="9"/>
                  <line x1="9" y1="9" x2="15" y2="15"/>
                  <line x1="15" y1="9" x2="9" y2="15"/>
                </svg>
              } label="Bloquear horario" />
          </div>
        </nav>

        <div style={{ height: '1px', background: C.panelBdr, margin: '0 16px' }} />

        <div className="p-4 flex items-center gap-3 shrink-0"
          style={{
            transform: menuOpen ? 'translateY(0)' : 'translateY(12px)',
            opacity:   menuOpen ? 1 : 0,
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

      {/* ═════════════════════��════════════════════
          CONTENIDO
      ══════════════════════════════════════════ */}
      <main className="pt-[60px] min-h-screen" style={{ background: C.contentBg }}>

        {/* Sub-header — solo en vistas de agenda */}
        {view !== 'stats' && (
          <div className="sticky top-[60px] z-30 px-5 md:px-7 py-3"
            style={{
              background: 'rgba(247,247,248,0.97)', backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)', borderBottom: '1px solid #ececec',
              boxShadow: '0 1px 8px rgba(0,0,0,0.04)',
            }}>
            <div className="flex items-center justify-between gap-3 flex-wrap max-w-5xl mx-auto">

              {/* Fecha navegación */}
              <div className="flex items-center gap-2">
                <button onClick={prev}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-lg font-light transition-all duration-200"
                  style={{ color: C.textSecond, background: 'white', border: '1px solid #e5e7eb' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = C.accent; e.currentTarget.style.color = C.accent; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.color = C.textSecond; }}>
                  ‹
                </button>
                <h2 className="font-serif font-light italic capitalize"
                  style={{ fontSize: 'clamp(0.9rem, 2.5vw, 1.05rem)', color: C.textPrimary }}>
                  {dateTitle}
                </h2>
                <button onClick={next}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-lg font-light transition-all duration-200"
                  style={{ color: C.textSecond, background: 'white', border: '1px solid #e5e7eb' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = C.accent; e.currentTarget.style.color = C.accent; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.color = C.textSecond; }}>
                  ›
                </button>
              </div>

              {/* View switcher */}
              <div className="flex items-center gap-1">
                {[
                  { key: 'day',   label: 'Día'  },
                  { key: 'month', label: 'Mes'  },
                  { key: 'year',  label: 'Año'  },
                ].map(v => (
                  <button key={v.key} onClick={() => setView(v.key)}
                    className="font-sans text-xs px-3.5 py-1.5 rounded-full transition-all duration-200"
                    style={view === v.key
                      ? { background: C.accent, color: 'white', boxShadow: '0 2px 8px rgba(201,96,129,0.28)' }
                      : { background: 'white', color: C.textSecond, border: '1px solid #e5e7eb' }}>
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── ESTADÍSTICAS ── */}
        {view === 'stats' && <StatsView />}

        {/* ── CALENDARIO MENSUAL ── */}
        {view === 'month' && (
          <MonthCalendar
            currentDate={currentDate}
            appointments={appointments}
            loading={loading}
            onDayClick={day => { setCurrentDate(day); setView('day'); }}
            C={C}
            STATUS_COLORS={STATUS_COLORS}
            WEEK_DAYS={WEEK_DAYS}
          />
        )}

        {/* ── VISTA DE DÍA ── */}
        {view === 'day' && (
          <div className="p-5 md:p-7 max-w-2xl mx-auto">
            {/* Filtros */}
            <div className="flex gap-1.5 flex-wrap mb-5">
              {[
                { key: 'all',       label: 'Todas'      },
                { key: 'pending',   label: 'Pendientes' },
                { key: 'confirmed', label: 'Confirmadas'},
                { key: 'completed', label: 'Completadas'},
                { key: 'cancelled', label: 'Canceladas' },
              ].map(f => (
                <button key={f.key} onClick={() => setFilter(f.key)}
                  className="px-3 py-1.5 rounded-full font-sans text-xs transition-all duration-200"
                  style={filter === f.key
                    ? { background: C.accent, color: '#fff', boxShadow: '0 2px 8px rgba(201,96,129,0.28)' }
                    : { background: 'white', color: C.textSecond, border: '1px solid #e5e7eb' }}>
                  {f.label}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
              </div>
            ) : filteredAppts.length === 0 ? (
              <div className="text-center py-24">
                <span className="text-5xl block mb-5 animate-float">🌸</span>
                <p className="font-serif font-light italic mb-2" style={{ fontSize: '1.3rem', color: '#c4aa88' }}>Sin citas</p>
                <p className="font-sans text-sm" style={{ color: C.textSecond }}>No hay citas para este día</p>
              </div>
            ) : (
              <div className="space-y-3 animate-fade-in-up">
                {filteredAppts.map(appt => (
                  <AppointmentCard key={appt.id} appointment={appt} onStatusChange={handleStatusChange} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── VISTA ANUAL ── */}
        {view === 'year' && (
          <YearView
            currentDate={currentDate}
            appointments={appointments}
            loading={loading}
            onMonthClick={month => {
              const newDate = new Date(currentDate.getFullYear(), month, 1);
              setCurrentDate(newDate);
              setView('month');
            }}
            C={C}
            MONTHS_ES={MONTHS_ES}
          />
        )}
      </main>

      {showBlockModal && (
        <BlockModal
          defaultDate={currentDate}
          onClose={() => setShowBlockModal(false)}
          onCreated={loadAppointments}
        />
      )}
    </div>
  );
}

/* ══════════════════════════════════════════
    CALENDARIO MENSUAL
═══════════════════════════════════════���══ */
function MonthCalendar({ currentDate, appointments, loading, onDayClick, C, STATUS_COLORS, WEEK_DAYS }) {
  const monthStart  = startOfMonth(currentDate);
  const monthEnd    = endOfMonth(currentDate);
  const days        = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Relleno inicial (semana empieza en lunes)
  const startDow   = (getDay(monthStart) + 6) % 7; // 0=Lu … 6=Do
  const leadingEmpty = Array(startDow).fill(null);
  const grid = [...leadingEmpty, ...days];

  function getDayAppts(day) {
    return appointments.filter(a => isSameDay(parseISO(a.starts_at), day));
  }

  if (loading) {
    return (
      <div className="p-5 md:p-7 max-w-5xl mx-auto">
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 35 }).map((_, i) => (
            <div key={i} className="skeleton rounded-xl" style={{ height: '80px' }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-7 max-w-5xl mx-auto animate-fade-in-up">
      {/* Cabecera días semana */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {WEEK_DAYS.map(d => (
          <div key={d} className="text-center py-1.5">
            <span className="font-sans font-medium uppercase"
              style={{ fontSize: '0.6rem', color: C.textMuted, letterSpacing: '0.12em' }}>
              {d}
            </span>
          </div>
        ))}
      </div>

      {/* Grid días */}
      <div className="grid grid-cols-7 gap-2">
        {grid.map((day, idx) => {
          if (!day) return <div key={`empty-${idx}`} />;

          const dayAppts  = getDayAppts(day);
          const isCurrentMonth = isSameMonth(day, currentDate);
          const todayFlag = isToday(day);

          return (
            <div
              key={day.toISOString()}
              onClick={() => onDayClick(day)}
              className="rounded-xl p-2 cursor-pointer flex flex-col transition-all duration-200 group"
              style={{
                minHeight: '72px',
                background: todayFlag
                  ? 'linear-gradient(135deg, #fdf2f4, #fce4ec)'
                  : 'white',
                border: todayFlag
                  ? `1.5px solid ${C.accent}`
                  : '1px solid #f0f0f0',
                boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                opacity: isCurrentMonth ? 1 : 0.35,
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 16px rgba(201,96,129,0.12)'; e.currentTarget.style.borderColor = C.accent; }}
              onMouseLeave={e => {
                e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.04)';
                e.currentTarget.style.borderColor = todayFlag ? C.accent : '#f0f0f0';
              }}
            >
              {/* Número del día */}
              <span
                className="font-sans font-medium self-end leading-none mb-1"
                style={{
                  fontSize: '0.8rem',
                  color: todayFlag ? C.accent : C.textPrimary,
                  fontWeight: todayFlag ? '700' : '500',
                }}
              >
                {format(day, 'd')}
              </span>

              {/* Puntos de citas */}
              {dayAppts.length > 0 && (
                <div className="flex flex-wrap gap-0.5 mt-auto">
                  {dayAppts.slice(0, 4).map((appt, i) => (
                    <span
                      key={i}
                      className="rounded-full"
                      style={{
                        width: '6px', height: '6px',
                        background: STATUS_COLORS[appt.status] || C.accent,
                        flexShrink: 0,
                      }}
                    />
                  ))}
                  {dayAppts.length > 4 && (
                    <span className="font-sans" style={{ fontSize: '0.55rem', color: C.textMuted, lineHeight: '6px' }}>
                      +{dayAppts.length - 4}
                    </span>
                  )}
                </div>
              )}

              {/* Número de citas si hay */}
              {dayAppts.length > 0 && (
                <span className="font-sans mt-0.5" style={{ fontSize: '0.6rem', color: C.textMuted }}>
                  {dayAppts.length} {dayAppts.length === 1 ? 'cita' : 'citas'}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════��══
    VISTA ANUAL
══════════════════════════════════════════ */
function YearView({ currentDate, appointments, loading, onMonthClick, C, MONTHS_ES }) {
  const year = currentDate.getFullYear();

  if (loading) {
    return (
      <div className="p-5 md:p-7 max-w-5xl mx-auto grid grid-cols-3 md:grid-cols-4 gap-4">
        {Array.from({ length: 12 }).map((_, i) => <div key={i} className="skeleton rounded-2xl h-28" />)}
      </div>
    );
  }

  const monthData = MONTHS_ES.map((name, i) => ({
    name,
    index: i,
    total:     appointments.filter(a => {
      const d = parseISO(a.starts_at);
      return getMonth(d) === i;
    }).length,
    confirmed: appointments.filter(a => {
      const d = parseISO(a.starts_at);
      return getMonth(d) === i && a.status === 'confirmed';
    }).length,
    completed: appointments.filter(a => {
      const d = parseISO(a.starts_at);
      return getMonth(d) === i && a.status === 'completed';
    }).length,
  }));

  const maxTotal = Math.max(...monthData.map(m => m.total), 1);

  return (
    <div className="p-5 md:p-7 max-w-5xl mx-auto animate-fade-in-up">
      <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
        {monthData.map(m => {
          const pct     = Math.round((m.total / maxTotal) * 100);
          const isNow   = m.index === getMonth(new Date()) && year === new Date().getFullYear();

          return (
            <div
              key={m.name}
              onClick={() => onMonthClick(m.index)}
              className="rounded-2xl p-4 cursor-pointer transition-all duration-200 flex flex-col gap-2"
              style={{
                background: isNow ? 'linear-gradient(135deg, #fdf2f4, #fce4ec)' : 'white',
                border: isNow ? `1.5px solid ${C.accent}` : '1px solid #f0f0f0',
                boxShadow: '0 1px 8px rgba(0,0,0,0.04)',
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 6px 20px rgba(201,96,129,0.12)'; e.currentTarget.style.borderColor = C.accent; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 1px 8px rgba(0,0,0,0.04)'; e.currentTarget.style.borderColor = isNow ? C.accent : '#f0f0f0'; }}
            >
              <div className="flex items-start justify-between">
                <span className="font-sans font-medium text-sm" style={{ color: isNow ? C.accent : C.textPrimary }}>
                  {m.name}
                </span>
                {m.total > 0 && (
                  <span className="font-sans font-bold text-lg leading-none" style={{ color: C.accent }}>
                    {m.total}
                  </span>
                )}
              </div>

              {/* Barra de progreso */}
              <div className="w-full rounded-full overflow-hidden" style={{ height: '4px', background: '#f3f4f6' }}>
                <div style={{
                  height: '100%', width: `${pct}%`,
                  background: `linear-gradient(90deg, ${C.accent}, ${C.gold})`,
                  borderRadius: '999px',
                  transition: 'width 0.8s cubic-bezier(0.22,1,0.36,1)',
                }} />
              </div>

              <span className="font-sans text-xs" style={{ color: C.textMuted }}>
                {m.total === 0 ? 'Sin citas' : `${m.total} cita${m.total !== 1 ? 's' : ''}`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ════════════════════���═════════════════════
    AUXILIARES
════════════════════════��═════════════════ */
function HamburgerBtn({ open, onClick, C }) {
  return (
    <button onClick={onClick}
      className="relative w-10 h-10 flex flex-col items-center justify-center rounded-xl focus:outline-none shrink-0"
      aria-label={open ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={open}
      style={{ background: open ? C.accentSoft : 'transparent', transition: 'background 0.25s ease' }}
      onMouseEnter={e => { if (!open) e.currentTarget.style.background = '#f5f5f5'; }}
      onMouseLeave={e => { if (!open) e.currentTarget.style.background = 'transparent'; }}>
      <span className="block absolute" style={{
        width: '18px', height: '1.5px', borderRadius: '2px',
        background: open ? C.accent : '#374151',
        transform: open ? 'translateY(0) rotate(45deg)' : 'translateY(-5px)',
        transition: 'transform 0.38s cubic-bezier(0.77,0,0.175,1), background 0.25s ease',
      }}/>
      <span className="block absolute" style={{
        width: open ? '9px' : '18px', height: '1.5px', borderRadius: '2px',
        background: open ? C.accent : '#374151',
        opacity: open ? 0 : 1,
        transition: 'width 0.28s ease, opacity 0.22s ease, background 0.25s ease',
      }}/>
      <span className="block absolute" style={{
        width: '18px', height: '1.5px', borderRadius: '2px',
        background: open ? C.accent : '#374151',
        transform: open ? 'translateY(0) rotate(-45deg)' : 'translateY(5px)',
        transition: 'transform 0.38s cubic-bezier(0.77,0,0.175,1), background 0.25s ease',
      }}/>
    </button>
  );
}

function MenuSection({ label, open, delay, C }) {
  return (
    <p className="font-sans font-medium uppercase px-3 mb-1 mt-1"
      style={{
        fontSize: '0.62rem', letterSpacing: '0.12em', color: C.textMuted,
        transform: open ? 'translateX(0)' : 'translateX(-14px)',
        opacity:   open ? 1 : 0,
        transition: `transform 0.38s ease ${delay}ms, opacity 0.34s ease ${delay}ms`,
      }}>
      {label}
    </p>
  );
}

function MenuBtn({ active, open, delay, onClick, icon, label, C }) {
  return (
    <button onClick={onClick}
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
      onMouseEnter={e => { if (!active) { e.currentTarget.style.background = C.navHover; e.currentTarget.style.color = C.textPrimary; }}}
      onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.textSecond; }}}>
      <span style={{ color: active ? C.accent : C.textMuted, display: 'flex' }}>{icon}</span>
      {label}
    </button>
  );
}
