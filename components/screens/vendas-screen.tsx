'use client'

import { useState } from 'react'
import { useVendas, useMedicamentos, useClientes, useFormulas } from '@/lib/hooks'
import { ItemVenda, FORMAS_PAGAMENTO, FormaPagamento } from '@/lib/types'

const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export function VendasScreen() {
  const { vendas, add } = useVendas()
  const { medicamentos, update: updateMed } = useMedicamentos()
  const { clientes } = useClientes()
  const { formulas } = useFormulas()

  const [tab, setTab] = useState<'nova' | 'historico'>('nova')
  const [clienteId, setClienteId] = useState('')
  const [itens, setItens] = useState<ItemVenda[]>([])
  const [medId, setMedId] = useState('')
  const [qtd, setQtd] = useState<number|''>('')
  const [desconto, setDesconto] = useState<number|''>('')
  const [forma, setForma] = useState<FormaPagamento>('Dinheiro')
  const [parcelas, setParcelas] = useState(1)
  const [success, setSuccess] = useState(false)
  const [tipoItem, setTipoItem] = useState<'produto' | 'formula'>('produto')

  const subtotal = itens.reduce((s, i) => s + i.precoUnit * i.quantidade, 0)
  const descontoVal = Number(desconto) || 0
  const total = Math.max(0, subtotal - descontoVal)

  const addItem = () => {
    const qNum = Number(qtd) || 1
    if (tipoItem === 'formula') {
      const formula = formulas.find(f => f.id === medId)
      if (!formula) return
      const existing = itens.find(i => i.medicamentoId === medId)
      if (existing) setItens(p => p.map(i => i.medicamentoId === medId ? { ...i, quantidade: i.quantidade + qNum } : i))
      else setItens(p => [...p, { medicamentoId: formula.id, nome: `🧪 ${formula.nome}`, quantidade: qNum, precoUnit: formula.precoVenda, isFormula: true }])
    } else {
      const med = medicamentos.find(m => m.id === medId)
      if (!med) return
      const existing = itens.find(i => i.medicamentoId === medId)
      if (existing) setItens(p => p.map(i => i.medicamentoId === medId ? { ...i, quantidade: i.quantidade + qNum } : i))
      else setItens(p => [...p, { medicamentoId: med.id, nome: med.nome, quantidade: qNum, precoUnit: med.precoVenda }])
    }
    setMedId(''); setQtd('')
  }

  const removeItem = (id: string) => setItens(p => p.filter(i => i.medicamentoId !== id))

  const finalizarVenda = async () => {
    if (itens.length === 0) return
    const hoje = new Date().toISOString().split('T')[0]
    await add({ clienteId, itens, total, desconto: descontoVal, formaPagamento: forma, parcelas: forma === 'Crédito' ? parcelas : 1, data: hoje, status: 'Concluída' })

    // baixa de estoque
    for (const item of itens) {
      if (item.isFormula) {
        const formula = formulas.find(f => f.id === item.medicamentoId)
        if (formula) {
          for (const ing of formula.ingredientes) {
            const med = medicamentos.find(m => m.id === ing.medicamentoId)
            if (med) await updateMed(med.id, { quantidade: Math.max(0, med.quantidade - ing.quantidade * item.quantidade) })
          }
        }
      } else {
        const med = medicamentos.find(m => m.id === item.medicamentoId)
        if (med) await updateMed(med.id, { quantidade: Math.max(0, med.quantidade - item.quantidade) })
      }
    }
    setItens([]); setClienteId(''); setDesconto(''); setForma('Dinheiro'); setParcelas(1)
    setSuccess(true); setTimeout(() => setSuccess(false), 3000)
  }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1000 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.3px' }}>Vendas & Caixa</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          {(['nova', 'historico'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: '8px 18px', borderRadius: 9, border: 'none', fontSize: 13, fontWeight: 600,
              background: tab === t ? 'var(--accent)' : 'var(--bg2)',
              color: tab === t ? '#fff' : 'var(--text2)',
            }}>{t === 'nova' ? 'Nova venda' : 'Histórico'}</button>
          ))}
        </div>
      </div>

      {success && (
        <div style={{ background: 'var(--accentl)', border: '1px solid var(--accent)', borderRadius: 10, padding: '12px 16px', marginBottom: 20, color: 'var(--accent)', fontWeight: 600, fontSize: 14 }}>
          ✓ Venda finalizada com sucesso!
        </div>
      )}

      {tab === 'nova' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 }}>
          <div>
            <div style={{ background: '#fff', borderRadius: 14, border: '1px solid var(--border)', padding: '20px' }}>
              <p style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Adicionar produtos</p>

              {/* tipo selector */}
              <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                {(['produto','formula'] as const).map(t => (
                  <button key={t} onClick={() => { setTipoItem(t); setMedId('') }} style={{
                    padding: '6px 16px', borderRadius: 8, border: 'none', fontSize: 12, fontWeight: 600,
                    background: tipoItem === t ? 'var(--accent)' : 'var(--bg2)',
                    color: tipoItem === t ? '#fff' : 'var(--text2)',
                  }}>{t === 'produto' ? 'Produto' : '🧪 Fórmula'}</button>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                <select value={medId} onChange={e => setMedId(e.target.value)} style={{ flex: 1 }}>
                  <option value="">Selecione...</option>
                  {tipoItem === 'produto'
                    ? medicamentos.filter(m => m.quantidade > 0).map(m => (
                        <option key={m.id} value={m.id}>{m.nome} — {fmt(m.precoVenda)} (estoque: {m.quantidade} {m.unidade||'un'})</option>
                      ))
                    : formulas.map(f => (
                        <option key={f.id} value={f.id}>{f.nome} — {fmt(f.precoVenda)}</option>
                      ))
                  }
                </select>
                <input type="number" placeholder="Qtd" value={qtd} min={1} onChange={e => setQtd(e.target.value === '' ? '' : Number(e.target.value))} style={{ width: 70 }} />
                <button onClick={addItem} style={{ background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 9, padding: '9px 18px', fontWeight: 700 }}>Add</button>
              </div>

              {itens.length === 0 ? (
                <p style={{ color: 'var(--text3)', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>Nenhum produto adicionado</p>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      {['Produto','Qtd','Unit','Subtotal',''].map(h => (
                        <th key={h} style={{ textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '0 0 8px' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {itens.map(i => (
                      <tr key={i.medicamentoId} style={{ borderTop: '1px solid var(--bg2)' }}>
                        <td style={{ padding: '10px 0', fontSize: 13 }}>{i.nome}</td>
                        <td style={{ padding: '10px 0', fontSize: 13 }}>{i.quantidade}</td>
                        <td style={{ padding: '10px 0', fontSize: 13 }}>{fmt(i.precoUnit)}</td>
                        <td style={{ padding: '10px 0', fontSize: 13, fontWeight: 600, color: 'var(--accent)' }}>{fmt(i.precoUnit * i.quantidade)}</td>
                        <td style={{ padding: '10px 0' }}>
                          <button onClick={() => removeItem(i.medicamentoId)} style={{ background: 'none', border: 'none', color: 'var(--red)', fontSize: 18, fontWeight: 700, lineHeight: 1 }}>×</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* checkout */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ background: '#fff', borderRadius: 14, border: '1px solid var(--border)', padding: '20px' }}>
              <p style={{ fontWeight: 700, fontSize: 15, marginBottom: 14 }}>Finalizar venda</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>Cliente (opcional)</label>
                  <select value={clienteId} onChange={e => setClienteId(e.target.value)}>
                    <option value="">Sem identificação</option>
                    {clientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>Forma de pagamento</label>
                  <select value={forma} onChange={e => setForma(e.target.value as FormaPagamento)}>
                    {FORMAS_PAGAMENTO.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>

                {/* parcelas só quando crédito */}
                {forma === 'Crédito' && (
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>Parcelas</label>
                    <select value={parcelas} onChange={e => setParcelas(Number(e.target.value))}>
                      {[1,2,3,4,5,6,7,8,9,10,11,12].map(n => (
                        <option key={n} value={n}>{n}x {n > 1 ? `de ${fmt(total/n)}` : '(à vista)'}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>Desconto (R$)</label>
                  <input type="number" placeholder="0,00" value={desconto} min={0} step={0.01} onChange={e => setDesconto(e.target.value === '' ? '' : Number(e.target.value))} />
                </div>
              </div>
            </div>

            <div style={{ background: 'var(--accentl)', borderRadius: 14, border: '1px solid var(--greenl)', padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: 'var(--text2)' }}>Subtotal</span>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{fmt(subtotal)}</span>
              </div>
              {descontoVal > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 13, color: 'var(--red)' }}>Desconto</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--red)' }}>- {fmt(descontoVal)}</span>
                </div>
              )}
              {forma === 'Crédito' && parcelas > 1 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 13, color: 'var(--text2)' }}>Parcelado em</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--blue)' }}>{parcelas}x de {fmt(total/parcelas)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--greenl)', paddingTop: 10, marginTop: 6 }}>
                <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--green2)' }}>Total</span>
                <span style={{ fontSize: 20, fontWeight: 800, color: 'var(--green2)' }}>{fmt(total)}</span>
              </div>
            </div>

            <button onClick={finalizarVenda} disabled={itens.length === 0} style={{
              padding: '14px', background: itens.length === 0 ? 'var(--border)' : 'var(--accent)',
              color: '#fff', border: 'none', borderRadius: 12, fontWeight: 800, fontSize: 15,
              boxShadow: itens.length > 0 ? '0 4px 16px rgba(15,168,104,0.35)' : 'none',
            }}>
              Finalizar venda
            </button>
          </div>
        </div>
      )}

      {tab === 'historico' && (
        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid var(--border)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg2)' }}>
                {['Data','Cliente','Itens','Pagamento','Parcelas','Total','Status'].map(h => (
                  <th key={h} style={{ textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '12px 16px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {vendas.length === 0 && (
                <tr><td colSpan={7} style={{ padding: '20px 16px', color: 'var(--text3)', fontSize: 13 }}>Nenhuma venda registrada.</td></tr>
              )}
              {[...vendas].reverse().map(v => {
                const cliente = clientes.find(c => c.id === v.clienteId)
                return (
                  <tr key={v.id} style={{ borderTop: '1px solid var(--bg2)' }}>
                    <td style={{ padding: '12px 16px', fontSize: 13 }}>{v.data}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text2)' }}>{cliente?.nome || 'Não identificado'}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13 }}>{v.itens.length}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13 }}>{v.formaPagamento}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13 }}>{v.parcelas > 1 ? `${v.parcelas}x` : '—'}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>{fmt(v.total)}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: v.status === 'Concluída' ? 'var(--accentl)' : 'var(--redl)', color: v.status === 'Concluída' ? 'var(--accent)' : 'var(--red)' }}>{v.status}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
