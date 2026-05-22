'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'

export function LoginScreen() {
  const { login, error, setError } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    if (!email || !password) { setError('Preencha e-mail e senha.'); return }
    setLoading(true)
    try { await login(email, password) } finally { setLoading(false) }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #e8f5ee 0%, #f0f9f4 50%, #e4f0ea 100%)',
    }}>
      {/* decorative circles */}
      <div style={{ position: 'fixed', top: -80, right: -80, width: 320, height: 320, borderRadius: '50%', background: 'rgba(15,168,104,0.08)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: -60, left: -60, width: 240, height: 240, borderRadius: '50%', background: 'rgba(26,138,88,0.06)', pointerEvents: 'none' }} />

      <div style={{
        width: 380, background: '#fff', borderRadius: 20, padding: '40px 36px',
        boxShadow: '0 8px 48px rgba(15,168,104,0.12), 0 2px 8px rgba(0,0,0,0.06)',
        border: '1px solid rgba(15,168,104,0.15)',
      }}>
        {/* logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10, background: 'var(--accent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L3 7v10l9 5 9-5V7L12 2z" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round"/>
                <path d="M9 12h6M12 9v6" stroke="#fff" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <span style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.5px' }}>
              Farma<span style={{ color: 'var(--accent)' }}>CRM</span>
            </span>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text3)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Gestão inteligente para farmácias
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 12, fontWeight: 600, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>E-mail</label>
            <input type="email" placeholder="seu@email.com" value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              disabled={loading} autoComplete="email" />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 12, fontWeight: 600, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Senha</label>
            <input type="password" placeholder="••••••••" value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              disabled={loading} autoComplete="current-password" />
          </div>

          <button onClick={handleLogin} disabled={loading} style={{
            marginTop: 6, padding: '12px', borderRadius: 10, border: 'none',
            background: loading ? '#7ac9a8' : 'var(--accent)',
            color: '#fff', fontSize: 15, fontWeight: 700,
            letterSpacing: '0.02em', transition: 'opacity .2s',
            opacity: loading ? 0.8 : 1,
            boxShadow: '0 4px 16px rgba(15,168,104,0.3)',
          }}>
            {loading ? 'Entrando...' : 'Entrar no sistema'}
          </button>

          {error && (
            <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--red)', background: 'var(--redl)', padding: '8px 12px', borderRadius: 8 }}>
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
