'use client'

import { useEffect, useState } from 'react'
import {
  collection, onSnapshot, addDoc, updateDoc, deleteDoc,
  doc, query, orderBy, serverTimestamp,
} from 'firebase/firestore'
import { db } from './firebase'
import { Cliente, Medicamento, Venda, Pagamento, Formula } from './types'

function useCollection<T>(col: string, order = 'nome') {
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const q = query(collection(db, col), orderBy(order, 'asc'))
    const unsub = onSnapshot(q, (snap) => {
      setData(snap.docs.map((d) => ({ id: d.id, ...d.data() } as T)))
      setLoading(false)
    }, () => setLoading(false))
    return unsub
  }, [col, order])
  return { data, loading }
}

export function useClientes() {
  const { data, loading } = useCollection<Cliente>('clientes')
  const add = (c: Omit<Cliente, 'id'>) => addDoc(collection(db, 'clientes'), { ...c, criadoEm: serverTimestamp() })
  const update = (id: string, c: Partial<Cliente>) => updateDoc(doc(db, 'clientes', id), c)
  const remove = (id: string) => deleteDoc(doc(db, 'clientes', id))
  return { clientes: data, loading, add, update, remove }
}

export function useMedicamentos() {
  const { data, loading } = useCollection<Medicamento>('medicamentos')
  const add = (m: Omit<Medicamento, 'id'>) => addDoc(collection(db, 'medicamentos'), { ...m, criadoEm: serverTimestamp() })
  const update = (id: string, m: Partial<Medicamento>) => updateDoc(doc(db, 'medicamentos', id), m)
  const remove = (id: string) => deleteDoc(doc(db, 'medicamentos', id))
  return { medicamentos: data, loading, add, update, remove }
}

export function useFormulas() {
  const { data, loading } = useCollection<Formula>('formulas')
  const add = (f: Omit<Formula, 'id'>) => addDoc(collection(db, 'formulas'), { ...f, criadoEm: serverTimestamp() })
  const update = (id: string, f: Partial<Formula>) => updateDoc(doc(db, 'formulas', id), f)
  const remove = (id: string) => deleteDoc(doc(db, 'formulas', id))
  return { formulas: data, loading, add, update, remove }
}

export function useVendas() {
  const { data, loading } = useCollection<Venda>('vendas', 'data')
  const add = (v: Omit<Venda, 'id'>) => addDoc(collection(db, 'vendas'), { ...v, criadoEm: serverTimestamp() })
  const update = (id: string, v: Partial<Venda>) => updateDoc(doc(db, 'vendas', id), v)
  return { vendas: data, loading, add, update }
}

export function usePagamentos() {
  const { data, loading } = useCollection<Pagamento>('pagamentos', 'data')
  const add = (p: Omit<Pagamento, 'id'>) => addDoc(collection(db, 'pagamentos'), { ...p, criadoEm: serverTimestamp() })
  const update = (id: string, p: Partial<Pagamento>) => updateDoc(doc(db, 'pagamentos', id), p)
  const remove = (id: string) => deleteDoc(doc(db, 'pagamentos', id))
  return { pagamentos: data, loading, add, update, remove }
}
