'use client'

import { useState } from 'react'
import { usePagamentos } from '@/lib/hooks'
import { Pagamento, CATEGORIAS_FIN } from '@/lib/types'

const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const emptyPag = (): Omit<Pagamento, 'id'> => ({
  desc: '', valor: 0, tipo: 'Receita', categoria: 'Venda balcão',
  data: new Date().toISOString().split('T')[0], status: 'Pendente',
})

const STATUS_COLOR: Record<string, { bg: string; text: string }> = {
  Pago:     { bg: 'var(--accentl)', text: 'var(--accent)' },
  Pendente: { bg: 'var(--amberl)', text: 'var(--amber)' },
  Atrasado: { bg: 'var(--redl)',   text: 'var(--red)' },
}

export function FinanceiroScreen() {
  const { pagamentos, add, update, remove } = usePagamentos()
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Pagamento | null>(null)
  const [form, setForm] = useState(emptyPag())
  const [tipoFiltro, setTipoFiltro] = useState<'Todos' | 'Receita' | 'Despesa'>('Todos')

  const receitas = pagamentos.filter(p => p.tipo === 'Receita' && p.status === 'Pago').reduce((s, p) => s + p.valor, 0)
  const despesas = pagamentos.filter(p => p.tipo === 'Despesa' && p.status === 'Pago').reduce((s, p) => s + p.valor, 0)
  const pendentes = pagamentos.filter(p => p.status === 'Pendente').reduce((s, p) => s + p.valor, 0)

  const filtered = tipoFiltro === 'Todos' ? pagamentos : pagamentos.filter(p => p.tipo === tipoFiltro)

  const openNew = () => { setForm(emptyPag()); setEditing(null); setModal(true) }
  const openEdit = (p: Pagamento) => {
    setForm({ desc: p.desc, valor: p.valor, tipo: p.tipo, categoria: p.categoria, data: p.data, status: p.status })
    setEditing(p); setModal(true)
  }
  const save = async () => {
    if (!form.desc || !form.valor) return
    if (editing) await update(editing.id, form)
    else await add(form)
    setModal(false)
  }
  const f = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <div style={{ padding: '28px 32px', maxWidth: 900 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.3px' }}>Financeiro</h1>
        <button onClick={openNew} style={{ background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 20px', fontWeight: 700, fontSize: 14, boxShadow: '0 4px 12px rgba(15,168,104,0.3)' }}>
          + Novo lançamento
        </button>
      </div>

      {/* summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Receitas pagas', value: fmt(receitas), color: 'var(--accent)' },
          { label: 'Despesas pagas', value: fmt(despesas), color: 'var(--red)' },
          { label: 'Saldo', value: fmt(receitas - despesas), color: receitas >= despesas ? 'var(--accent)' : 'var(--red)' },
        ].map(c => (
          <div key={c.label} style={{ background: '#fff', borderRadius: 14, padding: '18px 20px', border: '1px solid var(--border)' }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>{c.label}</p>
            <p style={{ fontSize: 22, fontWeight: 800, color: c.color }}>{c.value}</p>
          </div>
        ))}
      </div>

      {pendentes > 0 && (
        <div style={{ background: 'var(--amberl)', border: '1px solid #fcd34d', borderRadius: 10, padding: '12px 16px', marginBottom: 20, fontSize: 13, color: 'var(--amber)', fontWeight: 600 }}>
          ⏳ {fmt(pendentes)} em lançamentos pendentes
        </div>
      )}

      {/* filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {(['Todos', 'Receita', 'Despesa'] as const).map(t => (
          <button key={t} onClick={() => setTipoFiltro(t)} style={{
            padding: '6px 16px', borderRadius: 8, border: 'none', fontSize: 13, fontWeight: 600,
            background: tipoFiltro === t ? 'var(--accent)' : 'var(--bg2)',
            color: tipoFiltro === t ? '#fff' : 'var(--text2)',
          }}>{t}</button>
        ))}
      </div>

      <div style={{ background: '#fff', borderRadius: 14, border: '1px solid var(--border)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--bg2)' }}>
              {['Data', 'Descrição', 'Categoria', 'Tipo', 'Valor', 'Status', ''].map(h => (
                <th key={h} style={{ textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '12px 16px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={7} style={{ padding: '20px 16px', color: 'var(--text3)', fontSize: 13 }}>Nenhum lançamento.</td></tr>
            )}
            {[...filtered].reverse().map(p => (
              <tr key={p.id} style={{ borderTop: '1px solid var(--bg2)' }}>
                <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text2)' }}>{p.data}</td>
                <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 500 }}>{p.desc}</td>
                <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text3)' }}>{p.categoria}</td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: p.tipo === 'Receita' ? 'var(--accentl)' : 'var(--redl)', color: p.tipo === 'Receita' ? 'var(--accent)' : 'var(--red)' }}>{p.tipo}</span>
                </td>
                <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 700, color: p.tipo === 'Receita' ? 'var(--accent)' : 'var(--red)' }}>{fmt(p.valor)}</td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, ...STATUS_COLOR[p.status] }}>{p.status}</span>
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => openEdit(p)} style={{ background: 'var(--bg2)', border: 'none', borderRadius: 7, padding: '5px 12px', fontSize: 12, color: 'var(--text2)', fontWeight: 500 }}>Editar</button>
                    <button onClick={() => remove(p.id)} style={{ background: 'var(--redl)', border: 'none', borderRadius: 7, padding: '5px 12px', fontSize: 12, color: 'var(--red)', fontWeight: 500 }}>Remover</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: '28px', width: 440, boxShadow: '0 16px 48px rgba(0,0,0,0.15)' }}>
            <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>{editing ? 'Editar lançamento' : 'Novo lançamento'}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input placeholder="Descrição *" value={form.desc} onChange={f('desc')} />
              <input placeholder="Valor *" type="number" value={form.valor} onChange={f('valor')} />
              <select value={form.tipo} onChange={f('tipo')}>
                <option value="Receita">Receita</option>
                <option value="Despesa">Despesa</option>
              </select>
              <select value={form.categoria} onChange={f('categoria')}>
                {CATEGORIAS_FIN.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <input type="date" value={form.data} onChange={f('data')} />
              <select value={form.status} onChange={f('status')}>
                <option value="Pendente">Pendente</option>
                <option value="Pago">Pago</option>
                <option value="Atrasado">Atrasado</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button onClick={() => setModal(false)} style={{ flex: 1, padding: '10px', background: 'var(--bg2)', border: 'none', borderRadius: 10, fontWeight: 600, color: 'var(--text2)' }}>Cancelar</button>
              <button onClick={save} style={{ flex: 1, padding: '10px', background: 'var(--accent)', border: 'none', borderRadius: 10, fontWeight: 700, color: '#fff' }}>Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
