'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import {
  format, addMonths, subMonths, startOfMonth, endOfMonth,
  eachDayOfInterval, getDay, isSameDay, startOfToday, addMonths as addMo,
} from 'date-fns';
import { es } from 'date-fns/locale';
import { api } from '../../../lib/api';

const BUSINESS_NAME = process.env.NEXT_PUBLIC_BUSINESS_NAME || 'Studio Élégance';


const STEP_CONFIG = [
  { key: 'service',  label: 'Servicio',  icon: '✂' },
  { key: 'date',     label: 'Fecha',     icon: '◇' },
  { key: 'time',     label: 'Hora',      icon: '◎' },
  { key: 'confirm',  label: 'Confirmar', icon: '✦' },
];

export default function AgendaPage() {
  const { clientId } = useParams();

  const [step, setStep] = useState('service');
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loading, setLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [error, setError] = useState('');
  const [clientData, setClientData] = useState(null);

  useEffect(() => {
    api.services.list().then(setServices).catch(console.error);
    api.appointments.getByClient(clientId)
      .then(appt => { if (appt) setClientData({ name: appt.client_name }); })
      .catch(() => {});
  }, [clientId]);

  const loadSlots = useCallback(async (date, service) => {
    if (!date || !service) return;
    setSlotsLoading(true);
    setSlots([]);
    setSelectedSlot(null);
    try {
      const data = await api.availability.get(format(date, 'yyyy-MM-dd'), service.id);
      setSlots(data.slots || []);
    } catch {
      setError('No pudimos cargar los horarios. Intenta de nuevo.');
    } finally {
      setSlotsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedDate && selectedService) loadSlots(selectedDate, selectedService);
  }, [selectedDate, selectedService, loadSlots]);

  async function handleConfirm() {
    if (!selectedSlot || !selectedService || !clientId) return;
    setLoading(true);
    setError('');
    try {
      const appointment = await api.appointments.create({
        client_id: clientId,
        service_id: selectedService.id,
        starts_at: selectedSlot.datetime,
      });
      await api.appointments.notifyClient(appointment.id).catch(() => {});
      setStep('success');
    } catch (err) {
      setError(err.message || 'Ocurrió un error al confirmar tu cita. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  }

  const today    = startOfToday();
  const maxDate  = addMo(today, 2);
  const daysInMonth   = eachDayOfInterval({ start: currentMonth, end: endOfMonth(currentMonth) });
  const firstDayOfWeek = (getDay(currentMonth) + 6) % 7;
  const isDateAvailable = (date) => date >= today && date <= maxDate;

  const amSlots = slots.filter(s => parseInt(s.time) < 12 || (s.time.startsWith('1') && parseInt(s.time) < 12));
  const pmSlots = slots.filter(s => !amSlots.includes(s));

  const stepKeys       = STEP_CONFIG.map(s => s.key);
  const currentStepIdx = stepKeys.indexOf(step);

  return (
    <div className="min-h-screen bg-luxury-hero bg-pattern-dots">

      {/* ══════════════════════════════════════════
          HEADER
      ══════════════════════════════════════════ */}
      <header className="relative overflow-hidden">
        {/* Fondo */}
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(170deg, #fdfaf5 0%, #fdf2f4 45%, #fffbf0 100%)' }}
        />

        {/* Luces de fondo */}
        <div className="absolute -top-16 -right-16 w-72 h-72 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(201,96,129,0.08), transparent 70%)', filter: 'blur(30px)' }} />
        <div className="absolute -bottom-8 -left-8 w-56 h-56 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(233,180,43,0.07), transparent 70%)', filter: 'blur(25px)' }} />

        {/* Ornamento SVG */}
        <svg
          className="absolute right-6 top-6 opacity-[0.06] text-blush pointer-events-none"
          width="160" height="160" viewBox="0 0 180 180" fill="currentColor"
        >
          <ellipse cx="90" cy="35"  rx="11" ry="33" />
          <ellipse cx="90" cy="145" rx="11" ry="33" />
          <ellipse cx="35"  cy="90" rx="33" ry="11" />
          <ellipse cx="145" cy="90" rx="33" ry="11" />
          <ellipse cx="55"  cy="55"  rx="11" ry="33" transform="rotate(45 55 55)" />
          <ellipse cx="125" cy="55"  rx="11" ry="33" transform="rotate(-45 125 55)" />
          <ellipse cx="55"  cy="125" rx="11" ry="33" transform="rotate(-45 55 125)" />
          <ellipse cx="125" cy="125" rx="11" ry="33" transform="rotate(45 125 125)" />
          <circle cx="90" cy="90" r="16" />
        </svg>

        <div className="relative max-w-2xl mx-auto px-6 py-14 text-center">

          {/* Kicker */}
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="h-px w-12" style={{ background: 'linear-gradient(90deg, transparent, #f4cc6a)' }} />
            <span className="section-label">✦ &nbsp; Reservas &nbsp; ✦</span>
            <div className="h-px w-12" style={{ background: 'linear-gradient(90deg, #f4cc6a, transparent)' }} />
          </div>

          {/* Nombre del negocio */}
          <h1
            className="font-serif font-light italic leading-none tracking-wide mb-4"
            style={{
              fontSize: 'clamp(3rem, 9vw, 5.5rem)',
              background: 'linear-gradient(150deg, #8a6e47 0%, #a88b65 40%, #c96081 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              paddingBottom: '0.12em',
            }}
          >
            {BUSINESS_NAME}
          </h1>

          <p
            className="font-sans font-light uppercase tracking-widest mb-5"
            style={{ fontSize: '0.65rem', color: '#c4aa88', letterSpacing: '0.35em' }}
          >
            Experiencia de belleza de lujo
          </p>

          {clientData && (
            <div
              className="inline-flex items-center gap-2.5 rounded-full px-6 py-2 mt-1"
              style={{
                background: 'rgba(255,255,255,0.75)',
                border: '1px solid rgba(201,96,129,0.12)',
                backdropFilter: 'blur(8px)',
              }}
            >
              <span style={{ color: 'rgba(201,96,129,0.5)', fontSize: '0.65rem' }}>✦</span>
              <p className="font-sans font-light text-sm" style={{ color: '#a88b65' }}>
                Hola, <span className="font-medium" style={{ color: '#c96081' }}>{clientData.name}</span>
              </p>
              <span style={{ color: 'rgba(201,96,129,0.5)', fontSize: '0.65rem' }}>✦</span>
            </div>
          )}
        </div>

        {/* Borde inferior */}
        <div
          className="h-px w-full"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, #f4cc6a 25%, rgba(201,96,129,0.6) 50%, #f4cc6a 75%, transparent 100%)',
            opacity: 0.35,
          }}
        />
      </header>

      {/* ══════════════════════════════════════════
          CONTENIDO PRINCIPAL
      ══════════════════════════════════════════ */}
      <main className="max-w-2xl mx-auto px-4 py-12">

        {/* ─── STEP INDICATOR ─── */}
        {step !== 'success' && (
          <div className="flex items-start justify-center gap-0 mb-12">
            {STEP_CONFIG.map((s, i) => {
              const isActive = s.key === step;
              const isDone   = stepKeys.indexOf(s.key) < currentStepIdx;
              return (
                <div key={s.key} className="flex items-start">
                  <div className="flex flex-col items-center" style={{ width: 76 }}>
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-light transition-all duration-400"
                      style={
                        isActive
                          ? { background: 'linear-gradient(135deg,#e0849e,#c96081)', color: '#fff', boxShadow: '0 4px 18px rgba(201,96,129,0.38)', transform: 'scale(1.08)' }
                          : isDone
                            ? { background: 'linear-gradient(135deg,#fcefc5,#f4cc6a)', color: '#8a6e47', boxShadow: '0 2px 10px rgba(233,180,43,0.25)' }
                            : { background: 'rgba(245,232,208,0.6)', color: '#d9c8b0' }
                      }
                    >
                      {isDone ? '✓' : s.icon}
                    </div>
                    <span
                      className="text-[11px] mt-2 font-sans font-light tracking-wide transition-colors"
                      style={{ color: isActive ? '#c96081' : isDone ? '#c9a44a' : '#d9c8b0' }}
                    >
                      {s.label}
                    </span>
                  </div>

                  {i < STEP_CONFIG.length - 1 && (
                    <div className="shrink-0 mt-5" style={{ width: 20 }}>
                      <div
                        className="h-px w-full"
                        style={{
                          background: stepKeys.indexOf(s.key) < currentStepIdx
                            ? 'linear-gradient(90deg,#f4cc6a,#f9e09a)'
                            : 'rgba(245,232,208,0.8)',
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ─── PASO 1: ELEGIR SERVICIO ─── */}
        {step === 'service' && (
          <div className="animate-fade-in-up">
            <div className="text-center mb-10">
              <h2
                className="font-serif font-light italic mb-2"
                style={{ fontSize: 'clamp(1.8rem, 5vw, 2.6rem)', color: '#a88b65' }}
              >
                ¿Qué servicio deseas?
              </h2>
              <p className="font-sans font-light text-warm-300 text-sm tracking-wide">
                Selecciona el servicio que más te interese
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {services.map((service) => {
                const isSelected = selectedService?.id === service.id;
                return (
                  <button
                    key={service.id}
                    onClick={() => { setSelectedService(service); setStep('date'); }}
                    className="group text-left rounded-2xl p-6 transition-all duration-350"
                    style={isSelected
                      ? {
                          borderColor: '#c96081',
                          border: '1.5px solid #c96081',
                          background: 'linear-gradient(135deg,#fdf2f4,#fbe8ec)',
                          boxShadow: '0 8px 28px rgba(201,96,129,0.15)',
                        }
                      : {
                          border: '1px solid rgba(225,200,155,0.4)',
                          background: '#fff',
                          boxShadow: '0 2px 14px rgba(168,139,101,0.06)',
                        }
                    }
                    onMouseEnter={e => {
                      if (!isSelected) {
                        e.currentTarget.style.boxShadow = '0 8px 28px rgba(168,139,101,0.1)';
                        e.currentTarget.style.borderColor = 'rgba(201,96,129,0.2)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }
                    }}
                    onMouseLeave={e => {
                      if (!isSelected) {
                        e.currentTarget.style.boxShadow = '0 2px 14px rgba(168,139,101,0.06)';
                        e.currentTarget.style.borderColor = 'rgba(225,200,155,0.4)';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }
                    }}
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex-1 min-w-0">
                        <p
                          className="font-sans font-medium text-sm mb-1 transition-colors"
                          style={{ color: isSelected ? '#c96081' : '#a88b65' }}
                        >
                          {service.name}
                        </p>
                        {service.description && (
                          <p className="font-sans font-light text-warm-300 text-xs leading-relaxed line-clamp-2">
                            {service.description}
                          </p>
                        )}
                        <p className="font-sans font-light text-warm-300 text-xs mt-2">
                          ⏱ {service.duration_minutes} min
                        </p>
                      </div>

                      {service.price && (
                        <div className="text-right shrink-0">
                          <span
                            className="font-serif font-light text-xl"
                            style={{ color: isSelected ? '#c96081' : '#c9a44a' }}
                          >
                            ${parseFloat(service.price).toFixed(0)}
                          </span>
                          <p className="font-sans text-[10px] uppercase tracking-wide text-warm-300 mt-0.5">MXN</p>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ─── PASO 2: ELEGIR FECHA ─── */}
        {step === 'date' && (
          <div className="animate-fade-in-up">
            <div className="text-center mb-10">
              <h2
                className="font-serif font-light italic mb-4"
                style={{ fontSize: 'clamp(1.8rem, 5vw, 2.6rem)', color: '#a88b65' }}
              >
                Elige tu fecha
              </h2>
              <div
                className="inline-flex items-center gap-2.5 rounded-full px-5 py-2"
                style={{ background: '#fdf2f4', border: '1px solid rgba(201,96,129,0.12)' }}
              >
                <p className="font-sans font-medium text-sm" style={{ color: '#c96081' }}>{selectedService?.name}</p>
                <span className="font-sans font-light text-warm-300 text-xs">· {selectedService?.duration_minutes} min</span>
              </div>
            </div>

            <div className="card-luxury p-7">
              {/* Navegación del mes */}
              <div className="flex items-center justify-between mb-7">
                <button
                  onClick={() => setCurrentMonth(m => subMonths(m, 1))}
                  disabled={currentMonth <= startOfMonth(today)}
                  className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 text-xl disabled:opacity-20"
                  style={{ color: '#c4aa88' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#faf3e7'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                >
                  ‹
                </button>
                <h3
                  className="font-serif font-light italic capitalize"
                  style={{ fontSize: '1.3rem', color: '#a88b65' }}
                >
                  {format(currentMonth, 'MMMM yyyy', { locale: es })}
                </h3>
                <button
                  onClick={() => setCurrentMonth(m => addMonths(m, 1))}
                  disabled={currentMonth >= startOfMonth(maxDate)}
                  className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 text-xl disabled:opacity-20"
                  style={{ color: '#c4aa88' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#faf3e7'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                >
                  ›
                </button>
              </div>

              {/* Días de la semana */}
              <div className="grid grid-cols-7 mb-3">
                {['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'].map((d, i) => (
                  <div
                    key={d}
                    className="text-center py-2"
                    style={{
                      fontSize: '0.68rem',
                      fontFamily: 'var(--font-lato)',
                      fontWeight: 400,
                      letterSpacing: '0.06em',
                      color: i >= 5 ? 'rgba(201,96,129,0.5)' : '#d9c8b0',
                    }}
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* Grid de días */}
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                  <div key={`e-${i}`} />
                ))}

                {daysInMonth.map((day) => {
                  const available  = isDateAvailable(day);
                  const isSelected = selectedDate && isSameDay(day, selectedDate);
                  const isToday    = isSameDay(day, today);
                  const isWeekend  = getDay(day) === 0 || getDay(day) === 6;

                  return (
                    <button
                      key={day.toISOString()}
                      onClick={() => { if (available) { setSelectedDate(day); setStep('time'); } }}
                      disabled={!available}
                      className="aspect-square rounded-full flex items-center justify-center font-sans font-light transition-all duration-200"
                      style={{
                        fontSize: '0.82rem',
                        ...(isSelected
                          ? { background: 'linear-gradient(135deg,#e0849e,#c96081)', color: '#fff', boxShadow: '0 3px 14px rgba(201,96,129,0.38)' }
                          : isToday && available
                            ? { background: 'linear-gradient(135deg,#fcefc5,#f9e09a)', color: '#8a6e47', fontWeight: 500 }
                            : available
                              ? { color: isWeekend ? 'rgba(201,96,129,0.7)' : '#a88b65' }
                              : { color: '#ecdbb8', cursor: 'not-allowed' }),
                      }}
                    >
                      {format(day, 'd')}
                    </button>
                  );
                })}
              </div>

              {/* Leyenda */}
              <div className="flex items-center gap-5 mt-6 pt-5" style={{ borderTop: '1px solid rgba(245,232,208,0.8)' }}>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: 'linear-gradient(135deg,#fcefc5,#f9e09a)' }} />
                  <span className="font-sans font-light text-warm-300 text-xs">Hoy</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: 'linear-gradient(135deg,#e0849e,#c96081)' }} />
                  <span className="font-sans font-light text-warm-300 text-xs">Seleccionado</span>
                </div>
              </div>
            </div>

            <button onClick={() => setStep('service')} className="btn-secondary mt-5 w-full">
              ← Cambiar servicio
            </button>
          </div>
        )}

        {/* ─── PASO 3: ELEGIR HORARIO ─── */}
        {step === 'time' && (
          <div className="animate-fade-in-up">
            <div className="text-center mb-10">
              <h2
                className="font-serif font-light italic mb-2"
                style={{ fontSize: 'clamp(1.8rem, 5vw, 2.6rem)', color: '#a88b65' }}
              >
                Elige tu horario
              </h2>
              <p className="font-sans font-light text-warm-300 text-sm capitalize">
                {selectedDate && format(selectedDate, "EEEE d 'de' MMMM", { locale: es })}
              </p>
            </div>

            {slotsLoading ? (
              <div className="card-luxury p-7">
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="skeleton h-11 rounded-full" />
                  ))}
                </div>
              </div>
            ) : slots.length === 0 ? (
              <div className="card-luxury p-12 text-center">
                <div className="text-5xl mb-5 animate-float inline-block">🌸</div>
                <p
                  className="font-serif font-light italic mb-2"
                  style={{ fontSize: '1.3rem', color: '#c4aa88' }}
                >
                  Sin disponibilidad
                </p>
                <p className="font-sans font-light text-warm-300 text-sm mb-7 leading-relaxed">
                  No hay horarios para este día.<br />Por favor elige otra fecha.
                </p>
                <button onClick={() => setStep('date')} className="btn-secondary">
                  ← Elegir otra fecha
                </button>
              </div>
            ) : (
              <>
                <div className="card-luxury p-7 space-y-6">
                  {amSlots.length > 0 && (
                    <div>
                      <div className="flex items-center gap-3 mb-4">
                        <span className="h-px flex-1" style={{ background: 'rgba(245,232,208,0.8)' }} />
                        <span
                          className="font-sans font-light uppercase tracking-widest"
                          style={{ fontSize: '0.6rem', color: '#d9c8b0', letterSpacing: '0.3em' }}
                        >
                          Mañana
                        </span>
                        <span className="h-px flex-1" style={{ background: 'rgba(245,232,208,0.8)' }} />
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                        {amSlots.map((slot) => (
                          <SlotButton
                            key={slot.datetime}
                            slot={slot}
                            selectedSlot={selectedSlot}
                            onClick={() => { setSelectedSlot(slot); setStep('confirm'); }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {pmSlots.length > 0 && (
                    <div>
                      <div className="flex items-center gap-3 mb-4">
                        <span className="h-px flex-1" style={{ background: 'rgba(245,232,208,0.8)' }} />
                        <span
                          className="font-sans font-light uppercase tracking-widest"
                          style={{ fontSize: '0.6rem', color: '#d9c8b0', letterSpacing: '0.3em' }}
                        >
                          Tarde
                        </span>
                        <span className="h-px flex-1" style={{ background: 'rgba(245,232,208,0.8)' }} />
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                        {pmSlots.map((slot) => (
                          <SlotButton
                            key={slot.datetime}
                            slot={slot}
                            selectedSlot={selectedSlot}
                            onClick={() => { setSelectedSlot(slot); setStep('confirm'); }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {amSlots.length === 0 && pmSlots.length === 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                      {slots.map((slot) => (
                        <SlotButton
                          key={slot.datetime}
                          slot={slot}
                          selectedSlot={selectedSlot}
                          onClick={() => { setSelectedSlot(slot); setStep('confirm'); }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <button onClick={() => setStep('date')} className="btn-secondary mt-5 w-full">
                  ← Cambiar fecha
                </button>
              </>
            )}
          </div>
        )}

        {/* ─── PASO 4: CONFIRMACIÓN ─── */}
        {step === 'confirm' && selectedSlot && selectedService && selectedDate && (
          <div className="animate-fade-in-up">
            <div className="text-center mb-10">
              <h2
                className="font-serif font-light italic mb-2"
                style={{ fontSize: 'clamp(1.8rem, 5vw, 2.6rem)', color: '#a88b65' }}
              >
                Confirma tu cita
              </h2>
              <p className="font-sans font-light text-warm-300 text-sm">
                Revisa los detalles antes de confirmar
              </p>
            </div>

            <div className="card-luxury p-8 mb-5">
              {/* Ícono del servicio */}
              <div className="text-center mb-7">
                <p
                  className="font-serif font-light italic"
                  style={{ fontSize: '1.3rem', color: '#a88b65' }}
                >
                  {selectedService.name}
                </p>
              </div>

              <div className="divider-gold" />

              {/* Detalles */}
              <div className="space-y-0 mt-2">
                {[
                  { label: 'Fecha',    value: format(selectedDate, "EEEE d 'de' MMMM", { locale: es }), caps: true },
                  { label: 'Hora',     value: selectedSlot.time },
                  { label: 'Duración', value: `${selectedService.duration_minutes} minutos` },
                ].map(({ label, value, caps }) => (
                  <div
                    key={label}
                    className="flex items-center justify-between py-4"
                    style={{ borderBottom: '1px solid rgba(245,232,208,0.7)' }}
                  >
                    <span className="font-sans font-light text-warm-300 text-sm">{label}</span>
                    <span
                      className={`font-sans font-medium text-warm-500 text-sm ${caps ? 'capitalize' : ''}`}
                    >
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              {selectedService.price && (
                <div
                  className="mt-6 rounded-2xl p-5 text-center"
                  style={{
                    background: 'linear-gradient(135deg,#fef9ed,#fcefc5)',
                    border: '1px solid rgba(249,224,154,0.45)',
                  }}
                >
                  <span
                    className="font-sans font-light uppercase tracking-widest block mb-1"
                    style={{ fontSize: '0.6rem', color: '#c4aa88', letterSpacing: '0.25em' }}
                  >
                    Precio referencial
                  </span>
                  <p className="font-serif font-light" style={{ fontSize: '2.4rem', color: '#a88b65' }}>
                    ${parseFloat(selectedService.price).toFixed(0)}
                    <span className="font-sans font-light text-base text-warm-300 ml-2">MXN</span>
                  </p>
                </div>
              )}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-3.5 mb-5 text-sm text-center font-sans font-light">
                {error}
              </div>
            )}

            <button onClick={handleConfirm} disabled={loading} className="btn-blush w-full text-center mb-3">
              {loading ? (
                <span className="flex items-center justify-center gap-2.5">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Confirmando...
                </span>
              ) : '✦ Confirmar mi cita'}
            </button>
            <button onClick={() => setStep('time')} className="btn-secondary w-full text-center">
              ← Cambiar horario
            </button>
          </div>
        )}

        {/* ─── ÉXITO ─── */}
        {step === 'success' && (
          <div className="animate-scale-in text-center">
            <div
              className="relative rounded-3xl overflow-hidden p-12"
              style={{
                background: 'rgba(255,255,255,0.92)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255,255,255,0.8)',
                boxShadow: '0 16px 64px rgba(168,139,101,0.1), 0 4px 16px rgba(168,139,101,0.06)',
              }}
            >
              {/* Fondo decorativo */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ background: 'radial-gradient(ellipse at 50% -10%, rgba(201,96,129,0.05) 0%, transparent 60%)' }}
              />

              {/* Ícono */}
              <div className="relative inline-block mb-8">
                <div
                  className="w-28 h-28 rounded-full mx-auto flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg,#fdf2f4,#fef9ed)',
                    border: '1.5px solid rgba(201,96,129,0.12)',
                    boxShadow: '0 8px 32px rgba(201,96,129,0.1)',
                  }}
                >
                  <span className="text-5xl animate-float">🌸</span>
                </div>
                <span className="absolute -top-1 -right-1 text-gold-400 text-base animate-sparkle">✦</span>
                <span
                  className="absolute -bottom-1 -left-2 text-blush-300 text-sm animate-sparkle"
                  style={{ animationDelay: '0.9s' }}
                >
                  ✦
                </span>
              </div>

              <h2
                className="font-serif font-light italic mb-3"
                style={{ fontSize: 'clamp(2rem, 6vw, 3rem)', color: '#a88b65' }}
              >
                ¡Cita confirmada!
              </h2>

              <div className="divider-gold" />

              <p className="font-sans font-light text-warm-300 text-sm mb-9 leading-relaxed">
                Te enviamos los detalles por WhatsApp ✨<br />
                <span className="font-medium text-warm-400">¡Te esperamos con mucho cariño!</span>
              </p>

              {/* Resumen */}
              <div
                className="rounded-2xl p-6 text-left space-y-4"
                style={{
                  background: 'linear-gradient(135deg,#fdfaf5,#fdf2f4)',
                  border: '1px solid rgba(201,96,129,0.08)',
                }}
              >
                {[
                  { label: 'Servicio', value: selectedService?.name },
                  { label: 'Fecha',    value: selectedDate && format(selectedDate, "EEEE d 'de' MMMM", { locale: es }), caps: true },
                  { label: 'Hora',     value: selectedSlot?.time },
                ].map(({ label, value, caps }) => (
                  <div key={label} className="flex justify-between items-center">
                    <span className="font-sans font-light text-warm-300 text-sm">{label}</span>
                    <span
                      className={`font-sans font-medium text-warm-500 text-sm ${caps ? 'capitalize' : ''}`}
                    >
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              <p className="font-sans font-light text-warm-200 text-xs mt-8 tracking-wide">
                Recibirás un recordatorio por WhatsApp el día anterior ✦
              </p>
            </div>

            <div className="mt-10">
              <div className="divider-elegant">
                <span
                  className="font-sans font-light uppercase tracking-widest"
                  style={{ fontSize: '0.6rem', color: '#d9c8b0', letterSpacing: '0.35em' }}
                >
                  {BUSINESS_NAME}
                </span>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer
        className="text-center py-12 font-sans font-light tracking-wider"
        style={{ fontSize: '0.65rem', color: '#d9c8b0', letterSpacing: '0.15em' }}
      >
        © {new Date().getFullYear()} {BUSINESS_NAME} &nbsp;·&nbsp; Todos los derechos reservados
      </footer>
    </div>
  );
}

/* ─── Botón de horario ─── */
function SlotButton({ slot, selectedSlot, onClick }) {
  const isSelected = selectedSlot?.datetime === slot.datetime;
  return (
    <button
      onClick={onClick}
      className="py-3 px-2 rounded-full font-sans font-light text-sm transition-all duration-200 text-center"
      style={
        isSelected
          ? { background: 'linear-gradient(135deg,#e0849e,#c96081)', color: '#fff', boxShadow: '0 3px 14px rgba(201,96,129,0.38)' }
          : { background: '#faf3e7', color: '#a88b65' }
      }
      onMouseEnter={e => { if (!isSelected) { e.currentTarget.style.background = '#fbe8ec'; e.currentTarget.style.color = '#c96081'; } }}
      onMouseLeave={e => { if (!isSelected) { e.currentTarget.style.background = '#faf3e7'; e.currentTarget.style.color = '#a88b65'; } }}
    >
      {slot.time}
    </button>
  );
}
