'use client';

import { useState, useEffect } from 'react';
import {
  format, addDays, subDays, addMonths, subMonths, addYears, subYears,
  startOfToday, parseISO, getHours, getDate, getMonth, getDaysInMonth,
} from 'date-fns';
import { es } from 'date-fns/locale';
import {
  ResponsiveContainer,
  PieChart, Pie, Cell, Label, Tooltip as PieTooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as BarTooltip,
} from 'recharts';
import { api } from '../lib/api';

/* ── Paleta ── */
const ACCENT = '#c96081';
const GOLD   = '#d4a843';

/* Colores por estado — tonos de niña */
const STATUS_COLORS = {
  confirmed: '#e0849e',
  pending:   '#f4b8cb',
  completed: '#c084c0',
  cancelled: '#f9a8d4',
};

/* Paleta para servicios / trimestres — rosas, lilas, malvas */
const GIRLY_PALETTE = [
  '#e0849e', // rosa medio
  '#c084c0', // lila
  '#f9a8d4', // rosa pastel
  '#e879a3', // rosa fuerte
  '#d8b4fe', // lavanda
  '#fca5ba', // salmón rosa
  '#f0abfc', // orquídea
  '#fbcfe8', // rosa muy claro
];

const MONTHS = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

/* ── Tooltip personalizado para la barra ── */
function CustomBarTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'white', border: '1px solid #f0f0f0', borderRadius: '10px',
      padding: '8px 14px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
    }}>
      <p style={{ fontSize: '0.7rem', color: '#9ca3af', marginBottom: '2px' }}>{label}</p>
      <p style={{ fontSize: '1rem', fontWeight: '600', color: ACCENT }}>
        {payload[0].value} <span style={{ fontSize: '0.7rem', fontWeight: '400', color: '#6b7280' }}>citas</span>
      </p>
    </div>
  );
}

/* ── Tooltip personalizado para el donut ── */
function CustomPieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'white', border: '1px solid #f0f0f0', borderRadius: '10px',
      padding: '8px 14px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
    }}>
      <p style={{ fontSize: '0.72rem', color: '#6b7280', marginBottom: '2px' }}>{payload[0].name}</p>
      <p style={{ fontSize: '1.1rem', fontWeight: '700', color: payload[0].payload.color }}>{payload[0].value}</p>
    </div>
  );
}

export default function StatsView() {
  const [period,  setPeriod]  = useState('month');
  const [date,    setDate]    = useState(startOfToday());
  const [appts,   setAppts]   = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchData(); }, [period, date]);

  async function fetchData() {
    setLoading(true);
    try {
      const dateStr = format(date, 'yyyy-MM-dd');
      const data = await api.appointments.list(period, dateStr);
      setAppts(Array.isArray(data) ? data : []);
    } catch {
      setAppts([]);
    } finally {
      setLoading(false);
    }
  }

  /* ── Cálculos base ── */
  const total     = appts.length;
  const confirmed = appts.filter(a => a.status === 'confirmed').length;
  const pending   = appts.filter(a => a.status === 'pending').length;
  const completed = appts.filter(a => a.status === 'completed').length;
  const cancelled = appts.filter(a => a.status === 'cancelled').length;

  /* ── Donut: siempre por estado ── */
  const pieData = [
    { name: 'Confirmadas', value: confirmed, color: STATUS_COLORS.confirmed },
    { name: 'Pendientes',  value: pending,   color: STATUS_COLORS.pending   },
    { name: 'Completadas', value: completed, color: STATUS_COLORS.completed },
    { name: 'Canceladas',  value: cancelled, color: STATUS_COLORS.cancelled },
  ].filter(d => d.value > 0);

  /* ── Servicios más solicitados (top 6) ── */
  const serviceMap = {};
  appts.forEach(a => {
    const k = a.service_name || 'Sin servicio';
    serviceMap[k] = (serviceMap[k] || 0) + 1;
  });
  const serviceData = Object.entries(serviceMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, value], i) => ({ name, value, color: GIRLY_PALETTE[i] }));

  /* Datos barra */
  let barData = [];
  if (period === 'day') {
    barData = Array.from({ length: 13 }, (_, i) => {
      const h = i + 8;
      return { name: `${h}h`, Citas: appts.filter(a => getHours(parseISO(a.starts_at)) === h).length };
    });
  } else if (period === 'month') {
    const days = getDaysInMonth(date);
    barData = Array.from({ length: days }, (_, i) => ({
      name: String(i + 1),
      Citas: appts.filter(a => getDate(parseISO(a.starts_at)) === i + 1).length,
    }));
  } else {
    barData = MONTHS.map((m, i) => ({
      name: m,
      Citas: appts.filter(a => getMonth(parseISO(a.starts_at)) === i).length,
    }));
  }

  /* Navegación de fecha */
  function prev() {
    if (period === 'day')   setDate(d => subDays(d, 1));
    if (period === 'month') setDate(d => subMonths(d, 1));
    if (period === 'year')  setDate(d => subYears(d, 1));
  }
  function next() {
    if (period === 'day')   setDate(d => addDays(d, 1));
    if (period === 'month') setDate(d => addMonths(d, 1));
    if (period === 'year')  setDate(d => addYears(d, 1));
  }

  const dateLabel =
    period === 'day'   ? format(date, "d 'de' MMMM, yyyy", { locale: es }) :
    period === 'month' ? format(date, 'MMMM yyyy', { locale: es }) :
    format(date, 'yyyy');

  const barLabel =
    period === 'day' ? 'Citas por hora' :
    period === 'month' ? 'Citas por día' : 'Citas por mes';

  return (
    <div className="p-5 md:p-8 max-w-5xl mx-auto animate-fade-in-up">

      {/* ── Encabezado ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-8">
        <div>
          <h2
            className="font-serif font-light italic"
            style={{ fontSize: '1.6rem', color: '#1a1a1a' }}
          >
            Estadísticas
          </h2>
          <p
            className="font-sans capitalize mt-0.5"
            style={{ fontSize: '0.78rem', color: '#9ca3af' }}
          >
            {dateLabel}
          </p>
        </div>

        {/* Selector de periodo */}
        <div
          className="flex p-1 rounded-xl shrink-0"
          style={{ background: '#f3f4f6' }}
        >
          {[
            { key: 'day',   label: 'Día'  },
            { key: 'month', label: 'Mes'  },
            { key: 'year',  label: 'Año'  },
          ].map(p => (
            <button
              key={p.key}
              onClick={() => setPeriod(p.key)}
              className="font-sans px-5 py-2 rounded-lg text-sm transition-all duration-250"
              style={{
                fontWeight:  period === p.key ? '500' : '400',
                background:  period === p.key ? 'white' : 'transparent',
                color:       period === p.key ? ACCENT  : '#6b7280',
                boxShadow:   period === p.key ? '0 1px 6px rgba(0,0,0,0.09)' : 'none',
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Navegador de fecha ── */}
      <div
        className="flex items-center justify-between rounded-2xl px-5 py-3.5 mb-6"
        style={{ background: 'white', border: '1px solid #f0f0f0', boxShadow: '0 1px 8px rgba(0,0,0,0.04)' }}
      >
        <button
          onClick={prev}
          className="w-8 h-8 rounded-lg flex items-center justify-center font-light text-lg transition-all duration-200"
          style={{ color: '#9ca3af', background: '#f9fafb' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#fdf2f4'; e.currentTarget.style.color = ACCENT; }}
          onMouseLeave={e => { e.currentTarget.style.background = '#f9fafb'; e.currentTarget.style.color = '#9ca3af'; }}
        >
          ‹
        </button>
        <span
          className="font-sans font-medium capitalize"
          style={{ fontSize: '0.9rem', color: '#374151' }}
        >
          {dateLabel}
        </span>
        <button
          onClick={next}
          className="w-8 h-8 rounded-lg flex items-center justify-center font-light text-lg transition-all duration-200"
          style={{ color: '#9ca3af', background: '#f9fafb' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#fdf2f4'; e.currentTarget.style.color = ACCENT; }}
          onMouseLeave={e => { e.currentTarget.style.background = '#f9fafb'; e.currentTarget.style.color = '#9ca3af'; }}
        >
          ›
        </button>
      </div>

      {/* ── Gráficas ── */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="skeleton h-72 rounded-2xl" />
          <div className="skeleton h-72 rounded-2xl col-span-2" />
        </div>
      ) : total === 0 ? (
        <div
          className="rounded-2xl flex flex-col items-center justify-center py-20"
          style={{ background: 'white', border: '1px solid #f0f0f0' }}
        >
          <span className="text-4xl mb-4 animate-float">📊</span>
          <p className="font-serif font-light italic" style={{ fontSize: '1.2rem', color: '#c4aa88' }}>
            Sin datos para este período
          </p>
          <p className="font-sans text-sm mt-2" style={{ color: '#9ca3af' }}>
            Prueba seleccionando otro mes o año
          </p>
        </div>
      ) : (
        <>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          {/* ── Donut ── */}
          <div
            className="rounded-2xl p-6 flex flex-col"
            style={{ background: 'white', border: '1px solid #f0f0f0', boxShadow: '0 2px 16px rgba(0,0,0,0.04)' }}
          >
            <h3 className="font-sans font-medium text-sm mb-1" style={{ color: '#374151' }}>
              Por estado
            </h3>
            <p className="font-sans text-xs mb-4" style={{ color: '#9ca3af' }}>Distribución de citas</p>

            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <defs>
                  {pieData.map(d => (
                    <radialGradient key={d.name} id={`grad-${d.name}`} cx="50%" cy="50%" r="50%">
                      <stop offset="0%"   stopColor={d.color} stopOpacity={0.9} />
                      <stop offset="100%" stopColor={d.color} stopOpacity={0.7} />
                    </radialGradient>
                  ))}
                </defs>
                <Pie
                  data={pieData}
                  cx="50%" cy="50%"
                  innerRadius={58} outerRadius={82}
                  paddingAngle={4}
                  dataKey="value"
                  strokeWidth={0}
                  animationBegin={0}
                  animationDuration={900}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                  <Label
                    content={({ viewBox }) => {
                      const { cx, cy } = viewBox;
                      return (
                        <g>
                          <text
                            x={cx} y={cy - 6}
                            textAnchor="middle" dominantBaseline="middle"
                            style={{ fontSize: '26px', fontWeight: '700', fill: '#1a1a1a', fontFamily: 'serif' }}
                          >
                            {total}
                          </text>
                          <text
                            x={cx} y={cy + 14}
                            textAnchor="middle" dominantBaseline="middle"
                            style={{ fontSize: '10px', fill: '#9ca3af', fontFamily: 'sans-serif', letterSpacing: '0.08em', textTransform: 'uppercase' }}
                          >
                            total
                          </text>
                        </g>
                      );
                    }}
                  />
                </Pie>
                <PieTooltip content={<CustomPieTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Leyenda */}
            <div className="space-y-2.5 mt-4">
              {pieData.map(item => (
                <div key={item.name} className="flex items-center gap-2.5">
                  <span
                    className="shrink-0 rounded-full"
                    style={{ width: '8px', height: '8px', background: item.color }}
                  />
                  <span className="font-sans text-xs flex-1" style={{ color: '#6b7280' }}>
                    {item.name}
                  </span>
                  <span className="font-sans font-semibold text-xs" style={{ color: '#374151' }}>
                    {item.value}
                  </span>
                  <span className="font-sans text-xs" style={{ color: '#d1d5db', minWidth: '32px', textAlign: 'right' }}>
                    {total > 0 ? Math.round((item.value / total) * 100) : 0}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Barras timeline ── */}
          <div
            className="rounded-2xl p-6 md:col-span-2"
            style={{ background: 'white', border: '1px solid #f0f0f0', boxShadow: '0 2px 16px rgba(0,0,0,0.04)' }}
          >
            <h3 className="font-sans font-medium text-sm mb-1" style={{ color: '#374151' }}>
              {barLabel}
            </h3>
            <p className="font-sans text-xs mb-5" style={{ color: '#9ca3af' }}>
              Número de citas agendadas
            </p>

            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} barSize={period === 'month' ? 10 : 28} barCategoryGap="30%">
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor={ACCENT} stopOpacity={0.95} />
                    <stop offset="100%" stopColor={GOLD}   stopOpacity={0.75} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#9ca3af', fontFamily: 'sans-serif' }}
                  axisLine={false} tickLine={false}
                  interval={period === 'month' ? 4 : 0}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#9ca3af', fontFamily: 'sans-serif' }}
                  axisLine={false} tickLine={false}
                  allowDecimals={false} width={24}
                />
                <BarTooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(201,96,129,0.04)', radius: 8 }} />
                <Bar dataKey="Citas" fill="url(#barGradient)" radius={[6, 6, 2, 2]} animationBegin={100} animationDuration={800} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── Servicios más solicitados ── */}
        {serviceData.length > 0 && (
          <div
            className="rounded-2xl p-6 mt-4"
            style={{ background: 'white', border: '1px solid #f0f0f0', boxShadow: '0 2px 16px rgba(0,0,0,0.04)' }}
          >
            <div className="flex items-start justify-between mb-5">
              <div>
                <h3 className="font-sans font-medium text-sm mb-1" style={{ color: '#374151' }}>
                  Servicios más solicitados
                </h3>
                <p className="font-sans text-xs" style={{ color: '#9ca3af' }}>
                  {period === 'day' ? 'Servicios del día' : period === 'month' ? 'Servicios del mes' : 'Servicios del año'}
                </p>
              </div>
              <span
                className="font-sans text-xs px-3 py-1 rounded-full"
                style={{ background: 'rgba(201,96,129,0.08)', color: ACCENT }}
              >
                {total} citas en total
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3.5">
              {serviceData.map((item, i) => {
                const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
                return (
                  <div key={item.name}>
                    {/* Nombre + conteo */}
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="shrink-0 rounded-full"
                          style={{ width: '8px', height: '8px', background: item.color }}
                        />
                        <span
                          className="font-sans text-xs truncate"
                          style={{ color: '#374151' }}
                          title={item.name}
                        >
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 ml-3">
                        <span className="font-sans font-semibold text-xs" style={{ color: '#374151' }}>
                          {item.value}
                        </span>
                        <span className="font-sans text-xs" style={{ color: '#d1d5db', minWidth: '30px', textAlign: 'right' }}>
                          {pct}%
                        </span>
                      </div>
                    </div>
                    {/* Barra de progreso */}
                    <div
                      className="w-full rounded-full overflow-hidden"
                      style={{ height: '6px', background: '#f3f4f6' }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${pct}%`,
                          background: `linear-gradient(90deg, ${item.color}, ${GIRLY_PALETTE[(i + 2) % GIRLY_PALETTE.length]})`,
                          borderRadius: '999px',
                          transition: 'width 0.8s cubic-bezier(0.22,1,0.36,1)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        </>
      )}
    </div>
  );
}

