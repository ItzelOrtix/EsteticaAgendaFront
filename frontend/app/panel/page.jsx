'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  format, addDays, subDays, startOfWeek, endOfWeek,
  eachDayOfInterval, isSameDay, parseISO, isToday, startOfToday,
} from 'date-fns';
import { es } from 'date-fns/locale';
import { io as socketIO } from 'socket.io-client';
import { api } from '../../lib/api';
import AppointmentCard from '../../components/AppointmentCard';
import BlockModal from '../../components/BlockModal';
import NotificationToast from '../../components/NotificationToast';

const SOCKET_URL    = process.env.NEXT_PUBLIC_SOCKET_URL    || 'http://localhost:4000';
const BUSINESS_NAME = process.env.NEXT_PUBLIC_BUSINESS_NAME || 'Studio Élégance';

/* Colores del sidebar */
const S = {
  bg:        '#1a1209',
  border:    '#2a1e12',
  textMuted: '#9a8060',
  textSub:   '#6a5440',
  active:    '#261a10',
  hover:     '#221610',
  gold:      '#f4cc6a',
  blush:     '#e0849e',
};

export default function PanelPage() {
  const router = useRouter();
  const [user, setUser]                   = useState(null);
  const [view, setView]                   = useState('day');
  const [currentDate, setCurrentDate]     = useState(startOfToday());
  const [appointments, setAppointments]   = useState([]);
  const [loading, setLoading]             = useState(true);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter]               = useState('all');
  const socketRef  = useRef(null);
  const notifIdRef = useRef(0);

  useEffect(() => {
    const token    = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token) { router.push('/panel/login'); return; }
    if (userData) setUser(JSON.parse(userData));
  }, [router]);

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
    setLoading(true);
    try {
      const data = await api.appointments.list(view, format(currentDate, 'yyyy-MM-dd'));
      setAppointments(data);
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
      console.error('Error actualizando estado:', err);
    }
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/panel/login');
  }

  const filteredAppointments = filter === 'all'
    ? appointments
    : appointments.filter(a => a.status === filter);

  const todayAppts = appointments.filter(a => isSameDay(parseISO(a.starts_at), currentDate));
  const stats = {
    total:     todayAppts.length,
    pending:   todayAppts.filter(a => a.status === 'pending').length,
    confirmed: todayAppts.filter(a => a.status === 'confirmed').length,
    completed: todayAppts.filter(a => a.status === 'completed').length,
  };

  const weekDays = eachDayOfInterval({
    start: startOfWeek(currentDate, { weekStartsOn: 1 }),
    end:   endOfWeek(currentDate,   { weekStartsOn: 1 }),
  });

  function getAppointmentsForDay(day) {
    return filteredAppointments.filter(a => isSameDay(parseISO(a.starts_at), day));
  }

  const dateTitle = view === 'day'
    ? format(currentDate, "EEEE d 'de' MMMM, yyyy", { locale: es })
    : `${format(weekDays[0], 'd MMM', { locale: es })} – ${format(weekDays[6], 'd MMM yyyy', { locale: es })}`;

  return (
    <div className="min-h-screen bg-cream-50">
      <NotificationToast notifications={notifications} onDismiss={dismissNotification} />

      <div className="flex h-screen overflow-hidden">

        {/* ══════════════════════════════════════
            SIDEBAR
        ══════════════════════════════════════ */}
        <aside className="w-64 flex flex-col shrink-0" style={{ background: S.bg }}>

          {/* Logo */}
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
              className="font-serif font-light italic text-center leading-tight"
              style={{ fontSize: '1.25rem', color: '#f0e4d2' }}
            >
              {BUSINESS_NAME}
            </h1>
          </div>

          {/* Navegación */}
          <nav className="flex-1 p-4 space-y-0.5">
            <SideLabel label="Agenda" S={S} />
            <NavBtn active={view === 'day'}  onClick={() => { setView('day'); setCurrentDate(startOfToday()); }} icon="◈" label="Vista de día"    S={S} />
            <NavBtn active={view === 'week'} onClick={() => setView('week')}                                   icon="◫" label="Vista de semana" S={S} />

            <div className="pt-4">
              <SideLabel label="Acciones" S={S} />
              <NavBtn active={false} onClick={() => setShowBlockModal(true)} icon="◎" label="Bloquear horario" S={S} />
            </div>

            <div className="pt-4">
              <SideLabel label="Configuración" S={S} />
              <NavBtn active={false} onClick={() => router.push('/panel/servicios')} icon="✦" label="Servicios" S={S} />
            </div>
          </nav>

          {/* Stats del día */}
          {view === 'day' && (
            <div className="p-4" style={{ borderTop: `1px solid ${S.border}` }}>
              <SideLabel label="Hoy" S={S} />
              <div className="grid grid-cols-2 gap-2 mt-3">
                <StatBox value={stats.total}     label="Total"     bg="#241a0e" color="#c4aa88" />
                <StatBox value={stats.confirmed}  label="Confirm."  bg="#162414" color="#4ade80" />
                <StatBox value={stats.pending}    label="Pendiente" bg="#2a2210" color="#f4cc6a" />
                <StatBox value={stats.completed}  label="Listas"    bg="#201a14" color="#7a6550" />
              </div>
            </div>
          )}

          {/* Usuario */}
          <div className="p-4 flex items-center justify-between gap-3" style={{ borderTop: `1px solid ${S.border}` }}>
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center font-serif font-medium text-xs shrink-0"
              style={{
                background: 'linear-gradient(135deg,#2e2010,#3d2a18)',
                color: S.gold,
                border: `1px solid ${S.border}`,
              }}
            >
              {(user?.name || 'U')[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-sans font-medium text-sm truncate" style={{ color: '#d4c0a8' }}>{user?.name}</p>
              <p className="font-sans font-light text-xs truncate" style={{ color: S.textMuted }}>{user?.email}</p>
            </div>
            <button
              onClick={logout}
              className="font-sans font-light text-xs transition-opacity hover:opacity-60"
              style={{ color: S.textMuted }}
            >
              Salir
            </button>
          </div>
        </aside>

        {/* ══════════════════════════════════════
            CONTENIDO PRINCIPAL
        ══════════════════════════════════════ */}
        <main className="flex-1 overflow-y-auto" style={{ background: '#fdfaf5' }}>

          {/* Header sticky */}
          <div
            className="sticky top-0 z-10 px-7 py-4"
            style={{
              background: 'rgba(253,250,245,0.95)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              borderBottom: '1px solid rgba(235,220,200,0.5)',
              boxShadow: '0 1px 16px rgba(168,139,101,0.05)',
            }}
          >
            <div className="flex items-center justify-between gap-4 flex-wrap">

              {/* Navegación de fecha */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setCurrentDate(d => view === 'day' ? subDays(d, 1) : subDays(d, 7))}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-xl transition-all duration-200"
                  style={{ color: '#c4aa88' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#f5e8d0'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                >
                  ‹
                </button>
                <div>
                  <h2
                    className="font-serif font-light italic capitalize"
                    style={{ fontSize: '1.15rem', color: '#a88b65' }}
                  >
                    {dateTitle}
                  </h2>
                  {!isToday(currentDate) && (
                    <button
                      onClick={() => setCurrentDate(startOfToday())}
                      className="font-sans font-light text-xs hover:underline transition-colors"
                      style={{ color: '#c96081' }}
                    >
                      Ir a hoy
                    </button>
                  )}
                </div>
                <button
                  onClick={() => setCurrentDate(d => view === 'day' ? addDays(d, 1) : addDays(d, 7))}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-xl transition-all duration-200"
                  style={{ color: '#c4aa88' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#f5e8d0'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                >
                  ›
                </button>
              </div>

              {/* Filtros */}
              <div className="flex gap-1.5 flex-wrap">
                {[
                  { key: 'all',       label: 'Todas' },
                  { key: 'pending',   label: 'Pendientes' },
                  { key: 'confirmed', label: 'Confirmadas' },
                  { key: 'completed', label: 'Completadas' },
                  { key: 'cancelled', label: 'Canceladas' },
                ].map(f => (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    className="px-3.5 py-1.5 rounded-full font-sans font-light text-xs transition-all duration-200"
                    style={filter === f.key
                      ? { background: 'linear-gradient(135deg,#e0849e,#c96081)', color: '#fff', boxShadow: '0 2px 10px rgba(201,96,129,0.28)' }
                      : { background: '#f5e8d0', color: '#7a5c38' }
                    }
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ── VISTA DE DÍA ── */}
          {view === 'day' && (
            <div className="p-7 max-w-2xl mx-auto">
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="skeleton h-28 rounded-2xl" />
                  ))}
                </div>
              ) : filteredAppointments.length === 0 ? (
                <div className="text-center py-28">
                  <span className="text-5xl block mb-5 animate-float">🌸</span>
                  <p
                    className="font-serif font-light italic mb-2"
                    style={{ fontSize: '1.3rem', color: '#c4aa88' }}
                  >
                    Sin citas
                  </p>
                  <p className="font-sans font-light text-sm" style={{ color: '#8a7055' }}>
                    No hay citas agendadas para este día
                  </p>
                </div>
              ) : (
                <div className="space-y-3 animate-fade-in-up">
                  {filteredAppointments.map(appt => (
                    <AppointmentCard
                      key={appt.id}
                      appointment={appt}
                      onStatusChange={handleStatusChange}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── VISTA DE SEMANA ── */}
          {view === 'week' && (
            <div className="p-5 overflow-x-auto">
              <div className="min-w-[720px]">
                {/* Cabecera días */}
                <div
                  className="grid grid-cols-7 gap-2 mb-3 sticky z-10 py-2"
                  style={{ top: '73px', background: 'rgba(253,250,245,0.95)' }}
                >
                  {weekDays.map(day => (
                    <div
                      key={day.toISOString()}
                      className="text-center py-3 rounded-xl cursor-pointer transition-all duration-200 font-sans"
                      style={
                        isToday(day)
                          ? { background: 'linear-gradient(135deg,#e0849e,#c96081)', color: '#fff', boxShadow: '0 3px 14px rgba(201,96,129,0.32)' }
                          : isSameDay(day, currentDate)
                            ? { background: '#f5e8d0', color: '#a88b65' }
                            : { color: '#8a7055' }
                      }
                      onClick={() => { setCurrentDate(day); setView('day'); }}
                    >
                      <p
                        className="font-light uppercase tracking-wider"
                        style={{ fontSize: '0.6rem', letterSpacing: '0.18em' }}
                      >
                        {format(day, 'EEE', { locale: es })}
                      </p>
                      <p className="font-serif font-light text-xl mt-0.5">{format(day, 'd')}</p>
                      {getAppointmentsForDay(day).length > 0 && (
                        <div className="flex justify-center gap-0.5 mt-1.5">
                          {getAppointmentsForDay(day).slice(0, 3).map((_, i) => (
                            <span
                              key={i}
                              className="w-1 h-1 rounded-full"
                              style={{ background: isToday(day) ? 'rgba(255,255,255,0.75)' : '#e0849e' }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Grid de citas */}
                <div className="grid grid-cols-7 gap-2">
                  {weekDays.map(day => {
                    const dayAppts = getAppointmentsForDay(day);
                    return (
                      <div key={day.toISOString()} className="min-h-[200px] space-y-2">
                        {dayAppts.length === 0 ? (
                          <div
                            className="h-full min-h-[100px] rounded-xl flex items-center justify-center"
                            style={{ border: '1.5px dashed rgba(245,232,208,0.8)' }}
                          >
                            <span style={{ color: '#ecdbb8', fontSize: '0.7rem' }}>—</span>
                          </div>
                        ) : (
                          dayAppts.map(appt => (
                            <AppointmentCard
                              key={appt.id}
                              appointment={appt}
                              onStatusChange={handleStatusChange}
                              compact
                            />
                          ))
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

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

/* ── Auxiliares del sidebar ── */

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

function NavBtn({ active, onClick, icon, label, S }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-sans font-light text-sm transition-all duration-200 mb-0.5"
      style={
        active
          ? {
              background: 'linear-gradient(135deg, rgba(201,96,129,0.14), rgba(201,96,129,0.07))',
              color: S.blush,
              borderLeft: `2px solid ${S.blush}`,
            }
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

function StatBox({ value, label, bg, color }) {
  return (
    <div className="rounded-xl p-3 text-center" style={{ background: bg }}>
      <p className="font-serif font-light text-2xl" style={{ color }}>{value}</p>
      <p className="font-sans font-light mt-0.5" style={{ fontSize: '0.6rem', color: 'rgba(180,148,100,0.9)' }}>
        {label}
      </p>
    </div>
  );
}
