'use client';

import { useState, useEffect } from 'react';

const PHONE         = process.env.NEXT_PUBLIC_BUSINESS_PHONE || '';
const BUSINESS_NAME = process.env.NEXT_PUBLIC_BUSINESS_NAME || 'Studio Élégance';

const NAV_LINKS = [
  { label: 'Inicio',        href: '#inicio' },
  { label: 'Servicios',     href: '#servicios' },
  { label: 'Cómo funciona', href: '#proceso' },
];

export default function Navbar() {
  const [open,     setOpen]     = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const waLink = PHONE
    ? `https://wa.me/${PHONE.replace(/\D/g, '')}?text=Hola%2C%20quisiera%20agendar%20una%20cita`
    : null;

  /* ── Detectar scroll ── */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* ── Bloquear scroll del body cuando el menú está abierto ── */
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <>
      {/* ══════════════════════════════════════════
          BARRA DE NAVEGACIÓN
      ══════════════════════════════════════════ */}
      <header
        className="fixed top-0 left-0 right-0 z-50"
        style={{
          background: scrolled
            ? 'rgba(253, 250, 245, 0.96)'
            : 'transparent',
          backdropFilter:       scrolled ? 'blur(20px)' : 'none',
          WebkitBackdropFilter: scrolled ? 'blur(20px)' : 'none',
          borderBottom: scrolled
            ? '1px solid rgba(235,220,200,0.55)'
            : '1px solid transparent',
          boxShadow: scrolled ? '0 2px 24px rgba(168,139,101,0.07)' : 'none',
          transition: 'background 0.5s ease, border-color 0.5s ease, box-shadow 0.5s ease, backdrop-filter 0.5s ease',
        }}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 md:h-20 flex items-center justify-between">

          {/* ── Logo ── */}
          <a
            href="#inicio"
            onClick={() => setOpen(false)}
            className="font-serif font-light italic hover:opacity-70"
            style={{
              fontSize: 'clamp(1.15rem, 3vw, 1.5rem)',
              color: '#a88b65',
              transition: 'opacity 0.3s ease',
            }}
          >
            {BUSINESS_NAME}
          </a>

          {/* ── Botón hamburguesa (todas las pantallas) ── */}
          <button
            onClick={() => setOpen(v => !v)}
            className="relative w-11 h-11 flex flex-col items-center justify-center focus:outline-none rounded-full"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={open}
            style={{
              background: open
                ? 'rgba(201,96,129,0.08)'
                : scrolled ? 'rgba(168,139,101,0.06)' : 'rgba(255,255,255,0.08)',
              transition: 'background 0.3s ease',
            }}
          >
            {/* Barra superior */}
            <span
              className="block absolute"
              style={{
                width: '22px',
                height: '1.5px',
                borderRadius: '2px',
                background: open ? '#c96081' : '#a88b65',
                transform: open
                  ? 'translateY(0) rotate(45deg)'
                  : 'translateY(-6px)',
                transition: 'transform 0.4s cubic-bezier(0.77,0,0.175,1), background 0.3s ease',
              }}
            />
            {/* Barra central */}
            <span
              className="block absolute"
              style={{
                width: open ? '12px' : '22px',
                height: '1.5px',
                borderRadius: '2px',
                background: open ? '#c96081' : '#a88b65',
                opacity: open ? 0 : 1,
                transition: 'width 0.3s ease, opacity 0.25s ease, background 0.3s ease',
              }}
            />
            {/* Barra inferior */}
            <span
              className="block absolute"
              style={{
                width: '22px',
                height: '1.5px',
                borderRadius: '2px',
                background: open ? '#c96081' : '#a88b65',
                transform: open
                  ? 'translateY(0) rotate(-45deg)'
                  : 'translateY(6px)',
                transition: 'transform 0.4s cubic-bezier(0.77,0,0.175,1), background 0.3s ease',
              }}
            />
          </button>
        </div>
      </header>

      {/* ══════════════════════════════════════════
          OVERLAY DE FONDO
      ══════════════════════════════════════════ */}
      <div
        className="fixed inset-0 z-40"
        onClick={() => setOpen(false)}
        aria-hidden="true"
        style={{
          background: 'rgba(26,18,9,0.5)',
          backdropFilter:       open ? 'blur(4px)' : 'blur(0px)',
          WebkitBackdropFilter: open ? 'blur(4px)' : 'blur(0px)',
          opacity:       open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transition: 'opacity 0.45s ease, backdrop-filter 0.45s ease',
        }}
      />

      {/* ══════════════════════════════════════════
          PANEL DE MENÚ (slide desde la derecha)
      ══════════════════════════════════════════ */}
      <div
        className="fixed top-0 right-0 bottom-0 z-50 flex flex-col"
        style={{
          width: 'clamp(280px, 35vw, 400px)',
          background: 'linear-gradient(160deg, #fdfaf5 0%, #fdf5f7 55%, #fdfaf5 100%)',
          boxShadow: open
            ? '-12px 0 60px rgba(168,139,101,0.18), -4px 0 20px rgba(168,139,101,0.08)'
            : 'none',
          transform:  open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.5s cubic-bezier(0.77,0,0.175,1), box-shadow 0.5s ease',
        }}
      >
        {/* Ornamento SVG decorativo */}
        <svg
          className="absolute bottom-0 left-0 pointer-events-none"
          width="220" height="220" viewBox="0 0 200 200" fill="none"
          style={{ opacity: 0.04 }}
        >
          <circle cx="100" cy="100" r="90" stroke="#c96081" strokeWidth="0.6"/>
          <circle cx="100" cy="100" r="60" stroke="#e9b42b" strokeWidth="0.4"/>
          <circle cx="100" cy="100" r="12" fill="#c96081" opacity="0.5"/>
        </svg>

        {/* ── Cabecera ── */}
        <div
          className="flex items-center justify-between px-7 shrink-0"
          style={{
            height: '72px',
            borderBottom: '1px solid rgba(235,220,200,0.55)',
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="h-px w-10"
              style={{ background: 'linear-gradient(90deg, transparent, #f4cc6a)' }}
            />
            <span
              className="font-sans font-light uppercase tracking-widest"
              style={{ fontSize: '0.58rem', color: '#c9a44a', letterSpacing: '0.32em' }}
            >
              Menú
            </span>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="w-9 h-9 flex items-center justify-center rounded-full"
            aria-label="Cerrar menú"
            style={{
              background: 'rgba(168,139,101,0.07)',
              transition: 'background 0.2s ease',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(201,96,129,0.1)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(168,139,101,0.07)'; }}
          >
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              <line x1="1" y1="1" x2="12" y2="12" stroke="#a88b65" strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="12" y1="1" x2="1"  y2="12" stroke="#a88b65" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* ── Links ── */}
        <nav className="flex-1 px-7 pt-10 space-y-1 relative z-10">
          {NAV_LINKS.map((link, i) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="flex items-center gap-5 px-4 py-4 rounded-2xl group"
              style={{
                transform:  open ? 'translateX(0)'   : 'translateX(32px)',
                opacity:    open ? 1                  : 0,
                transition: `transform 0.5s cubic-bezier(0.22,1,0.36,1) ${i * 70 + 150}ms,
                             opacity   0.45s ease           ${i * 70 + 150}ms,
                             background 0.25s ease`,
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(201,96,129,0.05)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
            >
              {/* Número del item */}
              <span
                className="font-serif font-light italic shrink-0"
                style={{ fontSize: '0.75rem', color: '#e0c99a', minWidth: '20px' }}
              >
                0{i + 1}
              </span>

              {/* Separador vertical */}
              <span
                className="shrink-0 w-px h-5"
                style={{ background: 'linear-gradient(180deg, transparent, rgba(201,96,129,0.3), transparent)' }}
              />

              <span
                className="font-sans font-light tracking-widest uppercase"
                style={{
                  fontSize: '0.72rem',
                  color: '#8a7055',
                  letterSpacing: '0.22em',
                  transition: 'color 0.25s ease',
                }}
                onMouseEnter={e => { e.target.style.color = '#c96081'; }}
                onMouseLeave={e => { e.target.style.color = '#8a7055'; }}
              >
                {link.label}
              </span>

              {/* Flecha */}
              <span
                className="ml-auto opacity-0 group-hover:opacity-100"
                style={{
                  color: '#e0849e',
                  fontSize: '0.65rem',
                  transition: 'opacity 0.25s ease, transform 0.25s ease',
                  transform: 'translateX(-4px)',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateX(0)'; }}
              >
                →
              </span>
            </a>
          ))}

          {/* ── Separador dorado ── */}
          <div
            className="my-6 mx-4 h-px"
            style={{
              background: 'linear-gradient(90deg, rgba(201,96,129,0.2), rgba(244,204,106,0.35), transparent)',
              transform:  open ? 'scaleX(1)' : 'scaleX(0)',
              transformOrigin: 'left',
              transition: `transform 0.6s ease ${NAV_LINKS.length * 70 + 180}ms`,
            }}
          />

          {/* ── CTA ── */}
          {waLink && (
            <div
              style={{
                paddingLeft: '16px',
                paddingRight: '16px',
                transform:  open ? 'translateX(0)'   : 'translateX(32px)',
                opacity:    open ? 1                  : 0,
                transition: `transform 0.5s cubic-bezier(0.22,1,0.36,1) ${NAV_LINKS.length * 70 + 220}ms,
                             opacity   0.45s ease           ${NAV_LINKS.length * 70 + 220}ms`,
              }}
            >
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="btn-blush block text-center text-sm py-3"
              >
                Reservar mi cita
              </a>
            </div>
          )}
        </nav>

        {/* ── Footer del panel ── */}
        <div
          className="px-7 pb-8 relative z-10 shrink-0"
          style={{
            transform:  open ? 'translateY(0)' : 'translateY(16px)',
            opacity:    open ? 1 : 0,
            transition: `transform 0.5s ease ${NAV_LINKS.length * 70 + 300}ms,
                         opacity   0.45s ease ${NAV_LINKS.length * 70 + 300}ms`,
          }}
        >
          <div
            className="h-px mb-5"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(225,200,155,0.5), transparent)' }}
          />
          <p
            className="font-serif font-light italic text-center mb-1"
            style={{ fontSize: '1rem', color: '#c4aa88' }}
          >
            {BUSINESS_NAME}
          </p>
          <p
            className="font-sans font-light uppercase tracking-widest text-center"
            style={{ fontSize: '0.55rem', color: '#c4aa88', letterSpacing: '0.35em' }}
          >
            Belleza · Elegancia · Cuidado
          </p>
        </div>
      </div>
    </>
  );
}
