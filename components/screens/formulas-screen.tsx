'use client'

import { useState } from 'react'
import { useFormulas, useMedicamentos } from '@/lib/hooks'
import { Formula, IngredienteFormula, UNIDADES_MED, UnidadeMed } from '@/lib/types'

const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const emptyFormula = (): Omit<Formula, 'id'> => ({
  nome: '', descricao: '', ingredientes: [], precoVenda: 0, instrucoes: '',
})

type LinhaIngrediente = {
  key: number
  medId: string
  qtd: string
  unidade: UnidadeMed
}

const emptyLinha = (key: number): LinhaIngrediente => ({ key, medId: '', qtd: '', unidade: 'g' })

export function FormulasScreen() {
  const { formulas, add, update, remove } = useFormulas()
  const { medicamentos } = useMedicamentos()
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Formula | null>(null)
  const [form, setForm] = useState(emptyFormula())
  const [search, setSearch] = useState('')
  const [counter, setCounter] = useState(0)

  // linhas da tabela de ingredientes — começa com 5 linhas vazias
  const [linhas, setLinhas] = useState<LinhaIngrediente[]>([0,1,2,3,4].map(emptyLinha))

  const filtered = formulas.filter(f => f.nome.toLowerCase().includes(search.toLowerCase()))

  const addLinha = () => {
    const k = counter + 1
    setCounter(k)
    setLinhas(p => [...p, emptyLinha(k)])
  }

  const updateLinha = (key: number, field: keyof LinhaIngrediente, value: string) => {
    setLinhas(p => p.map(l => l.key === key ? { ...l, [field]: value } : l))
  }

  const removeLinha = (key: number) => {
    setLinhas(p => p.filter(l => l.key !== key))
  }

  const openNew = () => {
    setForm(emptyFormula())
    setEditing(null)
    setCounter(4)
    setLinhas([0,1,2,3,4].map(emptyLinha))
    setModal(true)
  }

  const openEdit = (f: Formula) => {
    setForm({ nome: f.nome, descricao: f.descricao, ingredientes: [...f.ingredientes], precoVenda: f.precoVenda, instrucoes: f.instrucoes })
    // converte ingredientes existentes em linhas
    const existentes: LinhaIngrediente[] = f.ingredientes.map((ing, i) => ({
      key: i, medId: ing.medicamentoId, qtd: String(ing.quantidade), unidade: ing.unidade,
    }))
    // adiciona linhas extras vazias para facilitar
    const extras = [1,2,3].map((_, i) => emptyLinha(f.ingredientes.length + i))
    setCounter(f.ingredientes.length + 3)
    setLinhas([...existentes, ...extras])
    setEditing(f)
    setModal(true)
  }

  const save = async () => {
    if (!form.nome) return
    // filtra só linhas preenchidas
    const ingredientes: IngredienteFormula[] = linhas
      .filter(l => l.medId && l.qtd && Number(l.qtd) > 0)
      .map(l => {
        const med = medicamentos.find(m => m.id === l.medId)!
        return { medicamentoId: med.id, nome: med.nome, quantidade: Number(l.qtd), unidade: l.unidade }
      })
    if (ingredientes.length === 0) return
    const final = { ...form, ingredientes }
    if (editing) await update(editing.id, final)
    else await add(final)
    setModal(false)
  }

  const custoPorUnidade = (ings: IngredienteFormula[]) =>
    ings.reduce((total, ing) => {
      const med = medicamentos.find(m => m.id === ing.medicamentoId)
      if (!med || !med.precoCusto || !med.quantidade) return total
      return total + (med.precoCusto / med.quantidade) * ing.quantidade
    }, 0)

  return (
    <div style={{ padding: '28px 32px', maxWidth: 900 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.3px' }}>Fórmulas</h1>
          <p style={{ fontSize: 13, color: 'var(--text3)', marginTop: 2 }}>Receitas de manipulação</p>
        </div>
        <button onClick={openNew} style={{ background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 20px', fontWeight: 700, fontSize: 14, boxShadow: '0 4px 12px rgba(15,168,104,0.3)' }}>
          + Nova fórmula
        </button>
      </div>

      <input placeholder="Buscar fórmula..." value={search} onChange={e => setSearch(e.target.value)} style={{ marginBottom: 20, maxWidth: 320 }} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.length === 0 && <p style={{ color: 'var(--text3)', fontSize: 13 }}>Nenhuma fórmula cadastrada.</p>}
        {filtered.map(f => {
          const custo = custoPorUnidade(f.ingredientes)
          const margem = f.precoVenda > 0 ? ((f.precoVenda - custo) / f.precoVenda * 100) : 0
          return (
            <div key={f.id} style={{ background: '#fff', borderRadius: 14, border: '1px solid var(--border)', padding: '18px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 18 }}>🧪</span>
                    <p style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>{f.nome}</p>
                  </div>
                  {f.descricao && <p style={{ fontSize: 13, color: 'var(--text3)', marginTop: 4, marginLeft: 28 }}>{f.descricao}</p>}
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 16 }}>
                  <p style={{ fontSize: 18, fontWeight: 800, color: 'var(--accent)' }}>{fmt(f.precoVenda)}</p>
                  <p style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>
                    Custo ~{fmt(custo)} · Margem {margem.toFixed(0)}%
                  </p>
                </div>
              </div>
              <div style={{ background: 'var(--bg2)', borderRadius: 10, padding: '12px 14px', marginBottom: 12 }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Ingredientes ({f.ingredientes.length})</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {f.ingredientes.map((ing, idx) => (
                    <span key={idx} style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 8, padding: '4px 12px', fontSize: 13, color: 'var(--text2)' }}>
                      {ing.nome} — <strong>{ing.quantidade} {ing.unidade}</strong>
                    </span>
                  ))}
                </div>
              </div>
              {f.instrucoes && <p style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 12, fontStyle: 'italic' }}>📋 {f.instrucoes}</p>}
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => openEdit(f)} style={{ background: 'var(--bg2)', border: 'none', borderRadius: 8, padding: '6px 14px', fontSize: 13, color: 'var(--text2)', fontWeight: 500 }}>Editar</button>
                <button onClick={() => remove(f.id)} style={{ background: 'var(--redl)', border: 'none', borderRadius: 8, padding: '6px 14px', fontSize: 13, color: 'var(--red)', fontWeight: 500 }}>Remover</button>
              </div>
            </div>
          )
        })}
      </div>

      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '20px' }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: '28px', width: '100%', maxWidth: 680, boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '92vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>

            <h2 style={{ fontSize: 17, fontWeight: 700 }}>{editing ? 'Editar fórmula' : 'Nova fórmula'}</h2>

            {/* dados gerais */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ gridColumn: '1/-1' }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>Nome da fórmula *</label>
                <input placeholder="Ex: Protetor Solar FPS 50" value={form.nome} onChange={e => setForm(p => ({ ...p, nome: e.target.value }))} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>Descrição</label>
                <input placeholder="Descrição opcional" value={form.descricao} onChange={e => setForm(p => ({ ...p, descricao: e.target.value }))} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>Preço de venda (R$)</label>
                <input type="number" placeholder="0,00" value={form.precoVenda || ''} min={0} step={0.01} onChange={e => setForm(p => ({ ...p, precoVenda: Number(e.target.value) }))} />
              </div>
              <div style={{ gridColumn: '1/-1' }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>Instruções de preparo</label>
                <textarea placeholder="Modo de preparo, temperatura, observações..." value={form.instrucoes} rows={2}
                  onChange={e => setForm(p => ({ ...p, instrucoes: e.target.value }))} style={{ resize: 'vertical' }} />
              </div>
            </div>

            {/* tabela de ingredientes */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Ingredientes — preencha quantos precisar
                </label>
                <button onClick={addLinha} style={{ background: 'var(--accentl)', color: 'var(--accent)', border: 'none', borderRadius: 8, padding: '5px 14px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                  + Mais linhas
                </button>
              </div>

              <div style={{ border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
                {/* header */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px 90px 32px', gap: 0, background: 'var(--bg2)', padding: '8px 12px' }}>
                  {['Matéria-prima / Produto', 'Quantidade', 'Unidade', ''].map(h => (
                    <span key={h} style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</span>
                  ))}
                </div>

                {/* linhas */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {linhas.map((linha, idx) => {
                    const med = medicamentos.find(m => m.id === linha.medId)
                    return (
                      <div key={linha.key} style={{
                        display: 'grid', gridTemplateColumns: '1fr 100px 90px 32px',
                        gap: 0, borderTop: idx === 0 ? 'none' : '1px solid var(--bg2)',
                        background: linha.medId ? '#fff' : idx % 2 === 0 ? '#fff' : 'var(--surface2)',
                        alignItems: 'center',
                      }}>
                        <div style={{ padding: '6px 8px 6px 12px' }}>
                          <select
                            value={linha.medId}
                            onChange={e => {
                              const m = medicamentos.find(x => x.id === e.target.value)
                              updateLinha(linha.key, 'medId', e.target.value)
                              if (m?.unidade) updateLinha(linha.key, 'unidade', m.unidade as UnidadeMed)
                            }}
                            style={{ fontSize: 13, padding: '7px 8px', border: '1.5px solid var(--border)', borderRadius: 7, width: '100%', background: '#fff', color: linha.medId ? 'var(--text)' : 'var(--text3)' }}
                          >
                            <option value="">— selecionar —</option>
                            {medicamentos.map(m => (
                              <option key={m.id} value={m.id}>{m.nome}</option>
                            ))}
                          </select>
                        </div>

                        <div style={{ padding: '6px 4px' }}>
                          <input
                            type="number" placeholder="0" min={0} step={0.001}
                            value={linha.qtd}
                            onChange={e => updateLinha(linha.key, 'qtd', e.target.value)}
                            style={{ fontSize: 13, padding: '7px 8px', border: '1.5px solid var(--border)', borderRadius: 7, width: '100%', textAlign: 'right' }}
                          />
                        </div>

                        <div style={{ padding: '6px 4px' }}>
                          <select
                            value={linha.unidade}
                            onChange={e => updateLinha(linha.key, 'unidade', e.target.value as UnidadeMed)}
                            style={{ fontSize: 13, padding: '7px 6px', border: '1.5px solid var(--border)', borderRadius: 7, width: '100%' }}
                          >
                            {UNIDADES_MED.map(u => <option key={u} value={u}>{u}</option>)}
                          </select>
                        </div>

                        <div style={{ padding: '6px 8px', textAlign: 'center' }}>
                          {linhas.length > 1 && (
                            <button onClick={() => removeLinha(linha.key)}
                              style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: 18, lineHeight: 1, cursor: 'pointer', fontWeight: 700, padding: '2px 4px' }}
                              title="Remover linha"
                            >×</button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 8 }}>
                💡 Deixe linhas em branco — só as preenchidas serão salvas.
              </p>
            </div>

            {/* preview custo */}
            {(() => {
              const preenchidas = linhas.filter(l => l.medId && l.qtd && Number(l.qtd) > 0)
              if (preenchidas.length === 0) return null
              const custoEst = preenchidas.reduce((total, l) => {
                const med = medicamentos.find(m => m.id === l.medId)
                if (!med || !med.precoCusto || !med.quantidade) return total
                return total + (med.precoCusto / med.quantidade) * Number(l.qtd)
              }, 0)
              const margem = form.precoVenda > 0 ? ((form.precoVenda - custoEst) / form.precoVenda * 100) : 0
              return (
                <div style={{ background: 'var(--accentl)', border: '1px solid var(--greenl)', borderRadius: 10, padding: '12px 16px', display: 'flex', gap: 24 }}>
                  <div>
                    <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Ingredientes</p>
                    <p style={{ fontSize: 18, fontWeight: 800, color: 'var(--accent)' }}>{preenchidas.length}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Custo estimado</p>
                    <p style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)' }}>{fmt(custoEst)}</p>
                  </div>
                  {form.precoVenda > 0 && (
                    <div>
                      <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Margem</p>
                      <p style={{ fontSize: 18, fontWeight: 800, color: margem >= 0 ? 'var(--accent)' : 'var(--red)' }}>{margem.toFixed(0)}%</p>
                    </div>
                  )}
                </div>
              )
            })()}

            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setModal(false)} style={{ flex: 1, padding: '11px', background: 'var(--bg2)', border: 'none', borderRadius: 10, fontWeight: 600, color: 'var(--text2)', fontSize: 14 }}>Cancelar</button>
              <button onClick={save} style={{ flex: 2, padding: '11px', background: 'var(--accent)', border: 'none', borderRadius: 10, fontWeight: 700, color: '#fff', fontSize: 14, boxShadow: '0 4px 12px rgba(15,168,104,0.3)' }}>
                Salvar fórmula
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
