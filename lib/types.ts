export type AvatarColor = 'av0' | 'av1' | 'av2' | 'av3'
export const AVATAR_COLORS: AvatarColor[] = ['av0', 'av1', 'av2', 'av3']

export interface Cliente {
  id: string
  nome: string
  cpf: string
  telefone: string
  email: string
  dataNasc: string
  obs: string
  cor: AvatarColor
}

export interface Medicamento {
  id: string
  nome: string
  categoria: CategoriaMed
  laboratorio: string
  principioAtivo: string
  quantidade: number
  unidade: UnidadeMed
  estoqueMinimo: number
  precoCusto: number
  precoVenda: number
  validade: string
  prescricao: boolean
}

export interface Formula {
  id: string
  nome: string
  descricao: string
  ingredientes: IngredienteFormula[]
  precoVenda: number
  instrucoes: string
}

export interface IngredienteFormula {
  medicamentoId: string
  nome: string
  quantidade: number
  unidade: UnidadeMed
}

export interface Venda {
  id: string
  clienteId: string
  itens: ItemVenda[]
  total: number
  desconto: number
  formaPagamento: FormaPagamento
  parcelas: number
  data: string
  status: 'Concluída' | 'Cancelada'
}

export interface ItemVenda {
  medicamentoId: string
  nome: string
  quantidade: number
  precoUnit: number
  isFormula?: boolean
}

export interface Pagamento {
  id: string
  desc: string
  valor: number
  tipo: 'Receita' | 'Despesa'
  categoria: string
  data: string
  status: 'Pendente' | 'Pago' | 'Atrasado'
}

export type CategoriaMed =
  | 'Medicamento'
  | 'Genérico'
  | 'Fitoterápico'
  | 'Suplemento'
  | 'Higiene'
  | 'Cosmético'
  | 'Matéria-prima'
  | 'Outro'

export type UnidadeMed = 'un' | 'g' | 'mg' | 'kg' | 'ml' | 'L' | 'cáps' | 'comp'
export type FormaPagamento = 'Dinheiro' | 'Crédito' | 'Débito' | 'Pix' | 'Convênio'

export const CATEGORIAS_MED: CategoriaMed[] = [
  'Medicamento','Genérico','Fitoterápico','Suplemento','Higiene','Cosmético','Matéria-prima','Outro',
]
export const UNIDADES_MED: UnidadeMed[] = ['un','g','mg','kg','ml','L','cáps','comp']
export const FORMAS_PAGAMENTO: FormaPagamento[] = ['Dinheiro','Crédito','Débito','Pix','Convênio']
export const CATEGORIAS_FIN = [
  'Compra de estoque','Salários','Aluguel','Energia/Água','Marketing','Venda balcão','Outros',
]
