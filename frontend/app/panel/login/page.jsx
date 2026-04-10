'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../../lib/api';

const BUSINESS_NAME = process.env.NEXT_PUBLIC_BUSINESS_NAME || 'Studio Élégance';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api.auth.login(email, password);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      router.push('/panel');
    } catch (err) {
      setError(err.message || 'Credenciales incorrectas');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden"
      style={{ background: 'linear-gradient(160deg, #fdfaf5 0%, #fdf2f4 40%, #fffbf0 100%)' }}
    >
      {/* Luces de fondo */}
      <div
        className="absolute top-1/3 right-1/4 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(201,96,129,0.1), transparent 70%)', filter: 'blur(50px)' }}
      />
      <div
        className="absolute bottom-1/3 left-1/4 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(233,180,43,0.08), transparent 70%)', filter: 'blur(60px)' }}
      />
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(201,96,129,0.04), transparent 70%)', filter: 'blur(60px)' }}
      />

      {/* Ornamento superior izquierda */}
      <svg
        className="absolute top-0 left-0 pointer-events-none"
        style={{ opacity: 0.055 }}
        width="320" height="320" viewBox="0 0 200 200" fill="none"
      >
        <circle cx="100" cy="100" r="90" stroke="#c96081" strokeWidth="0.5"/>
        <circle cx="100" cy="100" r="65" stroke="#c96081" strokeWidth="0.3"/>
        <ellipse cx="100" cy="22"  rx="9"  ry="26" fill="#c96081"/>
        <ellipse cx="100" cy="178" rx="9"  ry="26" fill="#c96081"/>
        <ellipse cx="22"  cy="100" rx="26" ry="9"  fill="#c96081"/>
        <ellipse cx="178" cy="100" rx="26" ry="9"  fill="#c96081"/>
        <ellipse cx="48"  cy="48"  rx="9"  ry="26" fill="#e9b42b" transform="rotate(45 48 48)"/>
        <ellipse cx="152" cy="48"  rx="9"  ry="26" fill="#e9b42b" transform="rotate(-45 152 48)"/>
        <ellipse cx="48"  cy="152" rx="9"  ry="26" fill="#e9b42b" transform="rotate(-45 48 152)"/>
        <ellipse cx="152" cy="152" rx="9"  ry="26" fill="#e9b42b" transform="rotate(45 152 152)"/>
        <circle cx="100" cy="100" r="14" fill="#c96081" opacity="0.4"/>
      </svg>

      {/* Ornamento inferior derecha */}
      <svg
        className="absolute bottom-0 right-0 pointer-events-none"
        style={{ opacity: 0.04 }}
        width="240" height="240" viewBox="0 0 200 200" fill="none"
      >
        <circle cx="100" cy="100" r="90" stroke="#e9b42b" strokeWidth="0.6"/>
        <circle cx="100" cy="100" r="60" stroke="#c96081" strokeWidth="0.4"/>
        <circle cx="100" cy="100" r="14" fill="#e9b42b" opacity="0.5"/>
      </svg>

      {/* Tarjeta */}
      <div className="relative w-full max-w-md animate-fade-in-up">

        {/* Glass card */}
        <div
          className="rounded-3xl p-10"
          style={{
            background: 'rgba(255,255,255,0.88)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.75)',
            boxShadow:
              '0 20px 64px rgba(168,139,101,0.1), 0 4px 16px rgba(168,139,101,0.06), inset 0 1px 0 rgba(255,255,255,0.9)',
          }}
        >
          {/* Encabezado */}
          <div className="text-center mb-10">
            {/* Kicker */}
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="h-px w-10" style={{ background: 'linear-gradient(90deg, transparent, #f4cc6a)' }} />
              <span className="section-label">Panel Profesional</span>
              <div className="h-px w-10" style={{ background: 'linear-gradient(90deg, #f4cc6a, transparent)' }} />
            </div>

            {/* Nombre del negocio */}
            <h1
              className="font-serif font-light italic leading-none tracking-wide mb-4"
              style={{
                fontSize: 'clamp(2.2rem, 7vw, 3.2rem)',
                background: 'linear-gradient(150deg, #8a6e47 0%, #a88b65 40%, #c96081 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              {BUSINESS_NAME}
            </h1>

            <p
              className="font-sans font-light tracking-widest uppercase"
              style={{ fontSize: '0.65rem', color: '#c4aa88', letterSpacing: '0.28em' }}
            >
              Acceso para estilistas
            </p>
          </div>

          {/* Línea decorativa */}
          <div
            className="h-px w-full mb-9"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(201,96,129,0.18), rgba(244,204,106,0.28), rgba(201,96,129,0.18), transparent)',
            }}
          />

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                className="block mb-2.5"
                style={{
                  fontFamily: 'var(--font-lato)',
                  fontSize: '0.65rem',
                  fontWeight: 400,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: '#c4aa88',
                }}
              >
                Correo electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="tu@email.com"
                required
                className="input-elegant"
                autoComplete="email"
              />
            </div>

            <div>
              <label
                className="block mb-2.5"
                style={{
                  fontFamily: 'var(--font-lato)',
                  fontSize: '0.65rem',
                  fontWeight: 400,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: '#c4aa88',
                }}
              >
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="input-elegant"
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div
                className="rounded-xl p-3.5 text-sm text-center font-sans font-light"
                style={{
                  background: '#fef2f2',
                  border: '1px solid rgba(252,165,165,0.35)',
                  color: '#dc2626',
                }}
              >
                {error}
              </div>
            )}

            <div className="pt-2">
              <button type="submit" disabled={loading} className="btn-blush w-full">
                {loading ? (
                  <span className="flex items-center justify-center gap-2.5">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Ingresando...
                  </span>
                ) : (
                  'Ingresar al panel'
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Firma de pie */}
        <p
          className="text-center mt-7 font-sans font-light tracking-widest"
          style={{ fontSize: '0.6rem', color: '#d9c8b0', letterSpacing: '0.2em' }}
        >
          © {new Date().getFullYear()} {BUSINESS_NAME}
        </p>
      </div>
    </div>
  );
}
