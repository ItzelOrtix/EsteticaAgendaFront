'use client';

import Navbar from '../components/Navbar';

const BUSINESS_NAME = process.env.NEXT_PUBLIC_BUSINESS_NAME || 'Studio Élégance';
const PHONE = process.env.NEXT_PUBLIC_BUSINESS_PHONE || '529514119974';

const SERVICES = [
  { icon: '🌸', name: 'Manicura & Pedicura', desc: 'Semipermanente, gel, acrílico y cuidado completo de manos y pies.' },
  { icon: '🌸', name: 'Tratamientos Faciales', desc: 'Limpieza profunda, hidratación y rituales de luminosidad.' },
  { icon: '🌸', name: 'Maquillaje Profesional', desc: 'Para eventos, sesiones fotográficas o tu día especial.' },
  { icon: '🌸', name: 'Cuidado del Cabello', desc: 'Corte, color, mechas, keratina y tratamientos capilares.' },
  { icon: '🌸', name: 'Cejas & Pestañas', desc: 'Diseño de cejas, laminado, extensiones y lifting de pestañas.' },
  { icon: '🌸', name: 'Masajes & Spa', desc: 'Rituales de relajación para reconectar con tu bienestar.' },
];

const STEPS = [
  { num: '01', title: 'Escríbenos', desc: 'Contáctanos por WhatsApp y cuéntanos qué servicio deseas.' },
  { num: '02', title: 'Elige tu cita', desc: 'Recibirás un enlace para seleccionar fecha y horario.' },
  { num: '03', title: 'Disfruta', desc: 'Llega y déjate consentir. Nosotras nos encargamos del resto.' },
];

export default function HomePage() {
  const waLink = PHONE
    ? `https://wa.me/${PHONE.replace(/\D/g, '')}?text=Hola%2C%20quisiera%20agendar%20una%20cita`
    : null;

  return (
    <div className="min-h-screen font-sans">

      <Navbar />

      {/* ══════════════════════════════════════════
          HERO
      ══════════════════════════════════════════ */}
      <section
        id="inicio"
        className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-6 bg-luxury-hero"
      >
        {/* Patrón de fondo sutil */}
        <div className="absolute inset-0 bg-pattern-fine opacity-60 pointer-events-none" />

        {/* Ornamento SVG — esquina superior derecha */}
        <svg
          className="absolute top-0 right-0 opacity-[0.055] pointer-events-none"
          width="520" height="520" viewBox="0 0 200 200" fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="100" cy="100" r="90" stroke="#c96081" strokeWidth="0.5"/>
          <circle cx="100" cy="100" r="70" stroke="#c96081" strokeWidth="0.3"/>
          <circle cx="100" cy="100" r="50" stroke="#e9b42b" strokeWidth="0.4"/>
          <ellipse cx="100" cy="20"  rx="8" ry="22" fill="#c96081"/>
          <ellipse cx="100" cy="180" rx="8" ry="22" fill="#c96081"/>
          <ellipse cx="20"  cy="100" rx="22" ry="8" fill="#c96081"/>
          <ellipse cx="180" cy="100" rx="22" ry="8" fill="#c96081"/>
          <ellipse cx="46" cy="46" rx="8" ry="22" fill="#e9b42b" transform="rotate(45 46 46)"/>
          <ellipse cx="154" cy="46" rx="8" ry="22" fill="#e9b42b" transform="rotate(-45 154 46)"/>
          <ellipse cx="46" cy="154" rx="8" ry="22" fill="#e9b42b" transform="rotate(-45 46 154)"/>
          <ellipse cx="154" cy="154" rx="8" ry="22" fill="#e9b42b" transform="rotate(45 154 154)"/>
          <circle cx="100" cy="100" r="12" fill="#c96081" opacity="0.5"/>
        </svg>

        {/* Ornamento — esquina inferior izquierda */}
        <svg
          className="absolute bottom-0 left-0 opacity-[0.04] pointer-events-none"
          width="360" height="360" viewBox="0 0 200 200" fill="none"
        >
          <circle cx="100" cy="100" r="90" stroke="#e9b42b" strokeWidth="0.6"/>
          <circle cx="100" cy="100" r="60" stroke="#c96081" strokeWidth="0.4"/>
          <circle cx="100" cy="100" r="12" fill="#e9b42b" opacity="0.6"/>
        </svg>

        {/* Punto de luz suave arriba */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] pointer-events-none"
          style={{ background: 'radial-gradient(ellipse, rgba(201,96,129,0.07) 0%, transparent 70%)' }}
        />

        {/* Contenido central */}
        <div className="relative z-10 text-center max-w-3xl mx-auto animate-fade-in-up">

          {/* Kicker */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <div className="h-px w-16" style={{ background: 'linear-gradient(90deg, transparent, #f4cc6a)' }} />
            <span className="section-label">Belleza · Exclusividad · Cuidado</span>
            <div className="h-px w-16" style={{ background: 'linear-gradient(90deg, #f4cc6a, transparent)' }} />
          </div>

          {/* Título principal */}
          <h1
            className="font-serif font-light italic leading-none tracking-wide mb-6"
            style={{
              fontSize: 'clamp(3.5rem, 10vw, 7.5rem)',
              background: 'linear-gradient(160deg, #8a6e47 0%, #a88b65 30%, #c96081 65%, #a88b65 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              paddingBottom: '0.12em',
            }}
          >
            {BUSINESS_NAME}
          </h1>

          {/* Línea decorativa */}
          <div className="flex items-center justify-center gap-3 my-6">
            <div className="h-px w-20 origin-left animate-draw-line" style={{ background: 'linear-gradient(90deg, transparent, rgba(201,96,129,0.4))' }} />
            <span style={{ color: 'rgba(201,96,129,0.5)', fontSize: '0.5rem' }}>◆</span>
            <span style={{ color: 'rgba(233,180,43,0.6)', fontSize: '0.4rem' }}>◆</span>
            <span style={{ color: 'rgba(201,96,129,0.5)', fontSize: '0.5rem' }}>◆</span>
            <div className="h-px w-20" style={{ background: 'linear-gradient(90deg, rgba(201,96,129,0.4), transparent)' }} />
          </div>

          {/* Tagline */}
          <p
            className="font-sans font-light tracking-widest uppercase mb-12"
            style={{ fontSize: '0.7rem', color: '#8a7055', letterSpacing: '0.35em' }}
          >
            Experiencia de belleza de alta gama
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {waLink ? (
              <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn-blush">
                Reservar mi cita
              </a>
            ) : (
              <span className="btn-blush opacity-60 cursor-default">Reservar mi cita</span>
            )}
            <a href="#servicios" className="btn-outline-gold">
              Ver servicios
            </a>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-70">
          <span className="font-sans text-[9px] tracking-widest uppercase" style={{ color: '#c4aa88' }}>
            Descubre
          </span>
          <div className="w-px h-8" style={{ background: 'linear-gradient(180deg, #c4aa88, transparent)' }} />
        </div>
      </section>

      {/* ══════════════════════════════════════════
          SERVICIOS
      ══════════════════════════════════════════ */}
      <section id="servicios" className="py-28 px-6 relative overflow-hidden" style={{ background: '#fdfaf5' }}>
        {/* Luz de fondo */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(201,96,129,0.04) 0%, transparent 60%)' }}
        />

        <div className="max-w-5xl mx-auto relative">

          {/* Encabezado de sección */}
          <div className="text-center mb-20">
            <p className="section-label mb-5">Catálogo</p>
            <h2
              className="font-serif font-light italic mb-4"
              style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)', color: '#a88b65' }}
            >
              Nuestros Servicios
            </h2>
            <p className="font-sans font-light text-sm tracking-wide max-w-md mx-auto leading-relaxed" style={{ color: '#8a7055' }}>
              Cada tratamiento está diseñado para realzar tu belleza natural con técnicas de primera y productos premium.
            </p>
          </div>

          {/* Grid de servicios */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((s, i) => (
              <div
                key={s.name}
                className="group rounded-2xl p-8 transition-all duration-500 cursor-default"
                style={{
                  background: '#fff',
                  border: '1px solid rgba(225,200,155,0.35)',
                  boxShadow: '0 2px 20px rgba(168,139,101,0.06)',
                  animationDelay: `${i * 0.08}s`,
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.boxShadow = '0 12px 40px rgba(201,96,129,0.1)';
                  e.currentTarget.style.borderColor = 'rgba(201,96,129,0.2)';
                  e.currentTarget.style.transform = 'translateY(-4px)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.boxShadow = '0 2px 20px rgba(168,139,101,0.06)';
                  e.currentTarget.style.borderColor = 'rgba(225,200,155,0.35)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                {/* Ícono con gradiente */}
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-6 transition-all duration-500"
                  style={{ background: 'linear-gradient(135deg, #fdfaf5, #fdf2f4)' }}
                >
                  {s.icon}
                </div>

                <h3 className="font-sans font-medium text-warm-500 text-sm mb-3 tracking-wide">
                  {s.name}
                </h3>
                <p className="font-sans font-light text-xs leading-relaxed" style={{ color: '#8a7055' }}>
                  {s.desc}
                </p>

                {/* Línea decorativa (siempre visible con baja opacidad) */}
                <div
                  className="mt-6 h-px"
                  style={{ background: 'linear-gradient(90deg, rgba(201,96,129,0.15), transparent)' }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          CÓMO FUNCIONA
      ══════════════════════════════════════════ */}
      <section
        id="proceso"
        className="py-28 px-6 relative overflow-hidden"
        style={{ background: 'linear-gradient(180deg, #fdf5f7 0%, #fdfaf5 100%)' }}
      >
        <div className="max-w-4xl mx-auto">

          {/* Encabezado */}
          <div className="text-center mb-20">
            <p className="section-label mb-5">Proceso</p>
            <h2
              className="font-serif font-light italic"
              style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)', color: '#a88b65' }}
            >
              Así de sencillo
            </h2>
          </div>

          {/* Steps */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 relative">
            {/* Línea conectora en desktop */}
            <div
              className="hidden md:block absolute top-8 left-1/6 right-1/6 h-px pointer-events-none"
              style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(201,96,129,0.2) 20%, rgba(233,180,43,0.3) 50%, rgba(201,96,129,0.2) 80%, transparent 100%)' }}
            />

            {STEPS.map((step, i) => (
              <div key={step.num} className="text-center relative">
                {/* Número */}
                <div
                  className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-6 font-serif font-light text-2xl italic"
                  style={{
                    background: i % 2 === 0
                      ? 'linear-gradient(135deg, #fdf2f4, #fbe8ec)'
                      : 'linear-gradient(135deg, #fef9ed, #fcefc5)',
                    border: i % 2 === 0
                      ? '1px solid rgba(201,96,129,0.15)'
                      : '1px solid rgba(244,204,106,0.4)',
                    color: i % 2 === 0 ? '#c96081' : '#c9a44a',
                    boxShadow: i % 2 === 0
                      ? '0 4px 20px rgba(201,96,129,0.1)'
                      : '0 4px 20px rgba(233,180,43,0.12)',
                  }}
                >
                  {step.num}
                </div>

                <h3 className="font-serif text-xl text-warm-500 italic mb-3">
                  {step.title}
                </h3>
                <p className="font-sans font-light text-sm leading-relaxed" style={{ color: '#8a7055' }}>
                  {step.desc}
                </p>
              </div>
            ))}
          </div>

          {/* CTA final */}
          {waLink && (
            <div className="text-center mt-20">
              <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn-blush">
                Comenzar ahora
              </a>
              <p className="text-xs mt-5 font-sans tracking-wide" style={{ color: '#a88b65' }}>
                Atención personalizada · Respuesta inmediata
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FOOTER
      ══════════════════════════════════════════ */}
      <footer className="py-16 px-6 text-center relative overflow-hidden" style={{ background: '#fdfaf5' }}>
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 100%, rgba(201,96,129,0.04) 0%, transparent 60%)' }}
        />

        <div className="relative">
          {/* Separador dorado */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="h-px w-24" style={{ background: 'linear-gradient(90deg, transparent, #f4cc6a)' }} />
            <span style={{ color: '#f4cc6a', fontSize: '0.4rem' }}>◆</span>
            <div className="h-px w-24" style={{ background: 'linear-gradient(90deg, #f4cc6a, transparent)' }} />
          </div>

          <p
            className="font-serif font-light italic mb-2"
            style={{ fontSize: '1.6rem', color: '#a88b65' }}
          >
            {BUSINESS_NAME}
          </p>
          <p
            className="font-sans font-light uppercase tracking-widest"
            style={{ fontSize: '0.6rem', color: '#9a7c5a', letterSpacing: '0.4em' }}
          >
            Belleza · Elegancia · Cuidado
          </p>

          <div className="mt-8 h-px max-w-xs mx-auto" style={{ background: 'linear-gradient(90deg, transparent, rgba(225,200,155,0.4), transparent)' }} />

          <p
            className="font-sans font-light mt-6"
            style={{ fontSize: '0.7rem', color: '#9a7c5a', letterSpacing: '0.1em' }}
          >
            © {new Date().getFullYear()} {BUSINESS_NAME} · Todos los derechos reservados
          </p>
        </div>
      </footer>
    </div>
  );
}
