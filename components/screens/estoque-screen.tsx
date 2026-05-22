'use client'

import { useState } from 'react'
import { useMedicamentos } from '@/lib/hooks'
import { Medicamento, CATEGORIAS_MED, UNIDADES_MED, CategoriaMed, UnidadeMed } from '@/lib/types'

const emptyMed = (): Omit<Medicamento, 'id'> => ({
  nome: '', categoria: 'Medicamento', laboratorio: '', principioAtivo: '',
  quantidade: 0, unidade: 'un', estoqueMinimo: 5,
  precoCusto: 0, precoVenda: 0, validade: '', prescricao: false,
})

const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export function EstoqueScreen() {
  const { medicamentos, add, update, remove } = useMedicamentos()
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState<CategoriaMed | 'Todos'>('Todos')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Medicamento | null>(null)
  const [form, setForm] = useState(emptyMed())

  const filtered = medicamentos.filter(m => {
    const matchSearch = m.nome.toLowerCase().includes(search.toLowerCase()) || (m.principioAtivo||'').toLowerCase().includes(search.toLowerCase())
    const matchCat = catFilter === 'Todos' || m.categoria === catFilter
    return matchSearch && matchCat
  })

  const openNew = () => { setForm(emptyMed()); setEditing(null); setModal(true) }
  const openEdit = (m: Medicamento) => {
    setForm({ nome: m.nome, categoria: m.categoria, laboratorio: m.laboratorio||'', principioAtivo: m.principioAtivo||'', quantidade: m.quantidade, unidade: m.unidade||'un', estoqueMinimo: m.estoqueMinimo, precoCusto: m.precoCusto, precoVenda: m.precoVenda, validade: m.validade||'', prescricao: m.prescricao||false })
    setEditing(m); setModal(true)
  }
  const save = async () => {
    if (!form.nome) return
    if (editing) await update(editing.id, form)
    else await add(form)
    setModal(false)
  }

  const fStr = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(p => ({ ...p, [k]: e.target.value }))
  const fNum = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [k]: e.target.value === '' ? '' : Number(e.target.value) }))

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1000 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.3px' }}>Estoque</h1>
          <p style={{ fontSize: 13, color: 'var(--text3)', marginTop: 2 }}>{medicamentos.length} itens cadastrados</p>
        </div>
        <button onClick={openNew} style={{ background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 20px', fontWeight: 700, fontSize: 14, boxShadow: '0 4px 12px rgba(15,168,104,0.3)' }}>
          + Novo item
        </button>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <input placeholder="Buscar por nome ou princípio ativo..." value={search}
          onChange={e => setSearch(e.target.value)} style={{ maxWidth: 320 }} />
        <select value={catFilter} onChange={e => setCatFilter(e.target.value as any)} style={{ width: 'auto' }}>
          <option value="Todos">Todas as categorias</option>
          {CATEGORIAS_MED.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div style={{ background: '#fff', borderRadius: 14, border: '1px solid var(--border)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--bg2)' }}>
              {['Produto','Categoria','Qtd / Unidade','Preço venda','Validade','Status',''].map(h => (
                <th key={h} style={{ textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '12px 16px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={7} style={{ padding: '20px 16px', color: 'var(--text3)', fontSize: 13 }}>Nenhum item encontrado.</td></tr>
            )}
            {filtered.map(m => {
              const baixo = m.quantidade <= m.estoqueMinimo
              return (
                <tr key={m.id} style={{ borderTop: '1px solid var(--bg2)' }}>
                  <td style={{ padding: '12px 16px' }}>
                    <p style={{ fontWeight: 600, color: 'var(--text)', fontSize: 13 }}>{m.nome}</p>
                    {m.principioAtivo && <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>{m.principioAtivo}</p>}
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text2)' }}>{m.categoria}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 700, color: baixo ? 'var(--red)' : 'var(--text)' }}>
                    {m.quantidade} <span style={{ fontWeight: 400, color: 'var(--text3)' }}>{m.unidade || 'un'}</span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--accent)', fontWeight: 600 }}>{fmt(m.precoVenda)}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text2)' }}>{m.validade || '—'}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: baixo ? 'var(--redl)' : 'var(--accentl)', color: baixo ? 'var(--red)' : 'var(--accent)' }}>{baixo ? 'Baixo' : 'OK'}</span>
                    {m.prescricao && <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: 'var(--bluel)', color: 'var(--blue)', marginLeft: 6 }}>Receita</span>}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => openEdit(m)} style={{ background: 'var(--bg2)', border: 'none', borderRadius: 7, padding: '5px 12px', fontSize: 12, color: 'var(--text2)', fontWeight: 500 }}>Editar</button>
                      <button onClick={() => remove(m.id)} style={{ background: 'var(--redl)', border: 'none', borderRadius: 7, padding: '5px 12px', fontSize: 12, color: 'var(--red)', fontWeight: 500 }}>Remover</button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: '28px', width: 500, boxShadow: '0 16px 48px rgba(0,0,0,0.15)', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>{editing ? 'Editar item' : 'Novo item no estoque'}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ gridColumn: '1/-1' }}>
                <input placeholder="Nome do produto *" value={form.nome} onChange={fStr('nome')} />
              </div>
              <select value={form.categoria} onChange={fStr('categoria')}>
                {CATEGORIAS_MED.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <input placeholder="Laboratório" value={form.laboratorio} onChange={fStr('laboratorio')} />
              <div style={{ gridColumn: '1/-1' }}>
                <input placeholder="Princípio ativo" value={form.principioAtivo} onChange={fStr('principioAtivo')} />
              </div>

              {/* quantidade + unidade juntos */}
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>Quantidade</label>
                <input type="number" placeholder="0" value={form.quantidade || ''} onChange={fNum('quantidade')} min={0} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>Unidade</label>
                <select value={form.unidade} onChange={fStr('unidade')}>
                  {UNIDADES_MED.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>Estoque mínimo</label>
                <input type="number" placeholder="5" value={form.estoqueMinimo || ''} onChange={fNum('estoqueMinimo')} min={0} />
              </div>
              <div />

              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>Preço de custo (R$)</label>
                <input type="number" placeholder="0,00" value={form.precoCusto || ''} onChange={fNum('precoCusto')} min={0} step={0.01} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>Preço de venda (R$)</label>
                <input type="number" placeholder="0,00" value={form.precoVenda || ''} onChange={fNum('precoVenda')} min={0} step={0.01} />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>Validade</label>
                <input type="date" value={form.validade} onChange={fStr('validade')} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', paddingTop: 24 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text2)', cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.prescricao} onChange={e => setForm(p => ({ ...p, prescricao: e.target.checked }))} style={{ width: 'auto' }} />
                  Exige receita médica
                </label>
              </div>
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
