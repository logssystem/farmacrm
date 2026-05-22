'use client'

import { useState } from 'react'
import { useClientes } from '@/lib/hooks'
import { Cliente, AVATAR_COLORS, AvatarColor } from '@/lib/types'

const CORES_AVATAR: Record<AvatarColor, string> = {
  av0: '#0fa868', av1: '#2563eb', av2: '#d97706', av3: '#c0392b',
}

const empty = (): Omit<Cliente, 'id'> => ({
  nome: '', cpf: '', telefone: '', email: '', dataNasc: '', obs: '',
  cor: 'av0',
})

export function ClientesScreen() {
  const { clientes, add, update, remove } = useClientes()
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Cliente | null>(null)
  const [form, setForm] = useState(empty())

  const filtered = clientes.filter(c =>
    c.nome.toLowerCase().includes(search.toLowerCase()) ||
    c.cpf.includes(search) || c.telefone.includes(search)
  )

  const openNew = () => { setForm(empty()); setEditing(null); setModal(true) }
  const openEdit = (c: Cliente) => { setForm({ nome: c.nome, cpf: c.cpf, telefone: c.telefone, email: c.email, dataNasc: c.dataNasc, obs: c.obs, cor: c.cor }); setEditing(c); setModal(true) }
  const save = async () => {
    if (!form.nome) return
    if (editing) await update(editing.id, form)
    else await add({ ...form, cor: AVATAR_COLORS[clientes.length % 4] })
    setModal(false)
  }
  const f = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <div style={{ padding: '28px 32px', maxWidth: 900 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.3px' }}>Clientes</h1>
          <p style={{ fontSize: 13, color: 'var(--text3)', marginTop: 2 }}>{clientes.length} cadastrados</p>
        </div>
        <button onClick={openNew} style={{
          background: 'var(--accent)', color: '#fff', border: 'none',
          borderRadius: 10, padding: '10px 20px', fontWeight: 700, fontSize: 14,
          boxShadow: '0 4px 12px rgba(15,168,104,0.3)',
        }}>+ Novo cliente</button>
      </div>

      <input placeholder="Buscar por nome, CPF ou telefone..." value={search}
        onChange={e => setSearch(e.target.value)}
        style={{ marginBottom: 20, maxWidth: 380 }} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.length === 0 && <p style={{ color: 'var(--text3)', fontSize: 13 }}>Nenhum cliente encontrado.</p>}
        {filtered.map(c => (
          <div key={c.id} style={{
            background: '#fff', borderRadius: 12, padding: '14px 18px',
            border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 14,
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
              background: CORES_AVATAR[c.cor] + '22',
              border: `2px solid ${CORES_AVATAR[c.cor]}44`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 15, fontWeight: 700, color: CORES_AVATAR[c.cor],
            }}>{c.nome.charAt(0).toUpperCase()}</div>
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 600, color: 'var(--text)', fontSize: 14 }}>{c.nome}</p>
              <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>
                {[c.cpf, c.telefone, c.email].filter(Boolean).join(' · ')}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => openEdit(c)} style={{
                background: 'var(--bg2)', border: 'none', borderRadius: 8,
                padding: '6px 14px', fontSize: 13, color: 'var(--text2)', fontWeight: 500,
              }}>Editar</button>
              <button onClick={() => remove(c.id)} style={{
                background: 'var(--redl)', border: 'none', borderRadius: 8,
                padding: '6px 14px', fontSize: 13, color: 'var(--red)', fontWeight: 500,
              }}>Remover</button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: '28px', width: 440, boxShadow: '0 16px 48px rgba(0,0,0,0.15)' }}>
            <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>{editing ? 'Editar cliente' : 'Novo cliente'}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input placeholder="Nome completo *" value={form.nome} onChange={f('nome')} />
              <input placeholder="CPF" value={form.cpf} onChange={f('cpf')} />
              <input placeholder="Telefone" value={form.telefone} onChange={f('telefone')} />
              <input placeholder="E-mail" type="email" value={form.email} onChange={f('email')} />
              <input placeholder="Data de nascimento" type="date" value={form.dataNasc} onChange={f('dataNasc')} />
              <textarea placeholder="Observações" value={form.obs} onChange={f('obs')} rows={2} />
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
