'use client'

import { useAuth } from '@/lib/auth-context'

type Tab = 'dashboard' | 'clientes' | 'estoque' | 'formulas' | 'vendas' | 'financeiro'

const NAV: { id: Tab; label: string; emoji: string }[] = [
  { id: 'dashboard',  label: 'Dashboard',  emoji: '📊' },
  { id: 'clientes',   label: 'Clientes',   emoji: '👥' },
  { id: 'estoque',    label: 'Estoque',    emoji: '💊' },
  { id: 'formulas',   label: 'Fórmulas',   emoji: '🧪' },
  { id: 'vendas',     label: 'Vendas',     emoji: '🛒' },
  { id: 'financeiro', label: 'Financeiro', emoji: '💰' },
]

export function Sidebar({ active, onChange }: { active: Tab; onChange: (t: Tab) => void }) {
  const { logout } = useAuth()

  return (
    <aside style={{
      width: 220, minHeight: '100vh', background: '#fff',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      padding: '20px 0', flexShrink: 0,
    }}>
      <div style={{ padding: '0 20px 24px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L3 7v10l9 5 9-5V7L12 2z" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round"/>
              <path d="M9 12h6M12 9v6" stroke="#fff" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.3px' }}>
              Farma<span style={{ color: 'var(--accent)' }}>CRM</span>
            </div>
            <div style={{ fontSize: 10, color: 'var(--text3)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Manipulação</div>
          </div>
        </div>
      </div>

      <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {NAV.map(item => {
          const isActive = active === item.id
          return (
            <button key={item.id} onClick={() => onChange(item.id)} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', borderRadius: 10, border: 'none',
              background: isActive ? 'var(--accentl)' : 'transparent',
              color: isActive ? 'var(--accent)' : 'var(--text2)',
              fontWeight: isActive ? 600 : 400, fontSize: 14,
              transition: 'all .15s', textAlign: 'left', width: '100%',
            }}>
              <span style={{ fontSize: 16 }}>{item.emoji}</span>
              {item.label}
            </button>
          )
        })}
      </nav>

      <div style={{ padding: '16px 12px', borderTop: '1px solid var(--border)' }}>
        <button onClick={logout} style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 12px', borderRadius: 10, border: 'none',
          background: 'transparent', color: 'var(--text3)', fontSize: 14, width: '100%',
        }}>
          <span style={{ fontSize: 16 }}>🚪</span> Sair
        </button>
      </div>
    </aside>
  )
}
