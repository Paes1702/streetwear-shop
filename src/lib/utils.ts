import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { ShippingRegion } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

const SHIPPING_TABLE: ShippingRegion[] = [
  { states: ['AM', 'PA', 'AC', 'RO', 'RR', 'AP', 'TO'], cost: 29.9, label: 'Norte' },
  { states: ['MA', 'PI', 'CE', 'RN', 'PB', 'PE', 'AL', 'SE', 'BA'], cost: 29.9, label: 'Nordeste' },
  { states: ['MT', 'MS', 'GO', 'DF'], cost: 19.9, label: 'Centro-Oeste' },
  { states: ['MG', 'ES', 'RJ', 'SP'], cost: 14.9, label: 'Sudeste' },
  { states: ['PR', 'SC', 'RS'], cost: 12.9, label: 'Sul' },
]

export function calculateShipping(cep: string, subtotal: number): number {
  if (subtotal >= 299) return 0

  const stateByCepPrefix: Record<string, string> = {
    '01': 'SP', '02': 'SP', '03': 'SP', '04': 'SP', '05': 'SP',
    '06': 'SP', '07': 'SP', '08': 'SP', '09': 'SP', '10': 'SP',
    '11': 'SP', '12': 'SP', '13': 'SP', '14': 'SP', '15': 'SP',
    '16': 'SP', '17': 'SP', '18': 'SP', '19': 'SP',
    '20': 'RJ', '21': 'RJ', '22': 'RJ', '23': 'RJ', '24': 'RJ',
    '25': 'RJ', '26': 'RJ', '27': 'RJ', '28': 'RJ',
    '29': 'ES',
    '30': 'MG', '31': 'MG', '32': 'MG', '33': 'MG', '34': 'MG',
    '35': 'MG', '36': 'MG', '37': 'MG', '38': 'MG', '39': 'MG',
    '40': 'BA', '41': 'BA', '42': 'BA', '43': 'BA', '44': 'BA',
    '45': 'BA', '46': 'BA', '47': 'BA', '48': 'BA',
    '49': 'SE',
    '50': 'PE', '51': 'PE', '52': 'PE', '53': 'PE', '54': 'PE',
    '55': 'PE', '56': 'PE',
    '57': 'AL', '58': 'PB', '59': 'RN',
    '60': 'CE', '61': 'CE', '62': 'CE', '63': 'CE',
    '64': 'PI', '65': 'MA', '66': 'PA', '67': 'PA',
    '68': 'PA', '69': 'AM',
    '70': 'DF', '71': 'DF', '72': 'DF', '73': 'DF',
    '74': 'GO', '75': 'GO', '76': 'GO',
    '77': 'TO', '78': 'MT', '79': 'MS',
    '80': 'PR', '81': 'PR', '82': 'PR', '83': 'PR', '84': 'PR',
    '85': 'PR', '86': 'PR', '87': 'PR',
    '88': 'SC', '89': 'SC',
    '90': 'RS', '91': 'RS', '92': 'RS', '93': 'RS', '94': 'RS',
    '95': 'RS', '96': 'RS', '97': 'RS', '98': 'RS', '99': 'RS',
  }

  const prefix = cep.replace('-', '').substring(0, 2)
  const state = stateByCepPrefix[prefix]

  if (!state) return 19.9

  for (const region of SHIPPING_TABLE) {
    if (region.states.includes(state)) return region.cost
  }

  return 19.9
}
