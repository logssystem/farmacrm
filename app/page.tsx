'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { LoginScreen } from '@/components/screens/login-screen'
import { Sidebar } from '@/components/screens/sidebar'
import { DashboardScreen } from '@/components/screens/dashboard-screen'
import { ClientesScreen } from '@/components/screens/clientes-screen'
import { EstoqueScreen } from '@/components/screens/estoque-screen'
import { FormulasScreen } from '@/components/screens/formulas-screen'
import { VendasScreen } from '@/components/screens/vendas-screen'
import { FinanceiroScreen } from '@/components/screens/financeiro-screen'

type Tab = 'dashboard' | 'clientes' | 'estoque' | 'formulas' | 'vendas' | 'financeiro'

export default function Home() {
  const { user, loading } = useAuth()
  const [tab, setTab] = useState<Tab>('dashboard')

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div style={{ fontSize: 14, color: 'var(--text3)' }}>Carregando...</div>
    </div>
  )

  if (!user) return <LoginScreen />

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar active={tab} onChange={setTab} />
      <main style={{ flex: 1, overflowY: 'auto', background: 'var(--bg)' }}>
        {tab === 'dashboard'  && <DashboardScreen />}
        {tab === 'clientes'   && <ClientesScreen />}
        {tab === 'estoque'    && <EstoqueScreen />}
        {tab === 'formulas'   && <FormulasScreen />}
        {tab === 'vendas'     && <VendasScreen />}
        {tab === 'financeiro' && <FinanceiroScreen />}
      </main>
    </div>
  )
}
