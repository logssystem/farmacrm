'use client'

import { useMedicamentos, useVendas, useClientes, usePagamentos } from '@/lib/hooks'

function StatCard({ label, value, sub, color = 'var(--accent)' }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 14, padding: '20px 22px',
      border: '1px solid var(--border)',
      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
    }}>
      <p style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>{label}</p>
      <p style={{ fontSize: 26, fontWeight: 700, color, letterSpacing: '-0.5px' }}>{value}</p>
      {sub && <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>{sub}</p>}
    </div>
  )
}

export function DashboardScreen() {
  const { medicamentos } = useMedicamentos()
  const { vendas } = useVendas()
  const { clientes } = useClientes()
  const { pagamentos } = usePagamentos()

  const hoje = new Date().toISOString().split('T')[0]
  const vendasHoje = vendas.filter(v => v.data === hoje && v.status === 'Concluída')
  const totalHoje = vendasHoje.reduce((s, v) => s + v.total, 0)
  const estoqueBaixo = medicamentos.filter(m => m.quantidade <= m.estoqueMinimo)
  const receitaTotal = pagamentos.filter(p => p.tipo === 'Receita' && p.status === 'Pago').reduce((s, p) => s + p.valor, 0)
  const despesaTotal = pagamentos.filter(p => p.tipo === 'Despesa' && p.status === 'Pago').reduce((s, p) => s + p.valor, 0)

  const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1100 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.3px' }}>Dashboard</h1>
        <p style={{ fontSize: 13, color: 'var(--text3)', marginTop: 3 }}>
          {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
        <StatCard label="Vendas hoje" value={fmt(totalHoje)} sub={`${vendasHoje.length} transações`} />
        <StatCard label="Clientes" value={String(clientes.length)} sub="cadastrados" color="var(--blue)" />
        <StatCard label="Itens no estoque" value={String(medicamentos.length)} sub={`${estoqueBaixo.length} com estoque baixo`} color={estoqueBaixo.length > 0 ? 'var(--amber)' : 'var(--accent)'} />
        <StatCard label="Saldo do mês" value={fmt(receitaTotal - despesaTotal)} sub={`Receitas: ${fmt(receitaTotal)}`} color={receitaTotal >= despesaTotal ? 'var(--accent)' : 'var(--red)'} />
      </div>

      {/* estoque baixo */}
      {estoqueBaixo.length > 0 && (
        <div style={{
          background: 'var(--amberl)', border: '1px solid #fcd34d', borderRadius: 14,
          padding: '18px 22px', marginBottom: 28,
        }}>
          <p style={{ fontWeight: 700, color: 'var(--amber)', marginBottom: 12, fontSize: 14 }}>
            ⚠ Estoque crítico — {estoqueBaixo.length} item(ns) abaixo do mínimo
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {estoqueBaixo.map(m => (
              <span key={m.id} style={{
                background: '#fff', border: '1px solid #fcd34d', borderRadius: 8,
                padding: '4px 12px', fontSize: 13, color: 'var(--amber)', fontWeight: 600,
              }}>
                {m.nome} — {m.quantidade} un
              </span>
            ))}
          </div>
        </div>
      )}

      {/* últimas vendas */}
      <div style={{ background: '#fff', borderRadius: 14, border: '1px solid var(--border)', padding: '20px 22px' }}>
        <p style={{ fontWeight: 700, color: 'var(--text)', marginBottom: 16, fontSize: 15 }}>Últimas vendas</p>
        {vendas.length === 0 ? (
          <p style={{ color: 'var(--text3)', fontSize: 13 }}>Nenhuma venda registrada.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Data', 'Itens', 'Pagamento', 'Total', 'Status'].map(h => (
                  <th key={h} style={{ textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '0 0 10px', borderBottom: '1px solid var(--border)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {vendas.slice(-8).reverse().map(v => (
                <tr key={v.id}>
                  <td style={{ padding: '10px 0', fontSize: 13, color: 'var(--text2)', borderBottom: '1px solid var(--bg2)' }}>{v.data}</td>
                  <td style={{ padding: '10px 0', fontSize: 13, color: 'var(--text2)', borderBottom: '1px solid var(--bg2)' }}>{v.itens.length} item(ns)</td>
                  <td style={{ padding: '10px 0', fontSize: 13, color: 'var(--text2)', borderBottom: '1px solid var(--bg2)' }}>{v.formaPagamento}</td>
                  <td style={{ padding: '10px 0', fontSize: 13, fontWeight: 700, color: 'var(--accent)', borderBottom: '1px solid var(--bg2)' }}>{fmt(v.total)}</td>
                  <td style={{ padding: '10px 0', borderBottom: '1px solid var(--bg2)' }}>
                    <span style={{
                      fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 20,
                      background: v.status === 'Concluída' ? 'var(--accentl)' : 'var(--redl)',
                      color: v.status === 'Concluída' ? 'var(--accent)' : 'var(--red)',
                    }}>{v.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
