// GERADO de @havix/widget-sdk 3.0.0 (HavixFront/packages/widget-sdk). Nao edite aqui: mude no SDK e rode
// node packages/widget-sdk/scripts/sync-devkit.mjs <HavixDevKit>

// Composables do widget: leem a ponte da loja (window.__HAVIX_HOST__) e, sem loja por perto (editor de paginas,
// DevKit), caem nos dados de exemplo. Use sempre estes em vez de window.__HAVIX_HOST__ direto.

import { mockApi, mockAuth, mockB2b, mockCart, mockStorage, mockToast } from './mocks'
import {
  HAVIX_HOST_VERSION,
  type HavixApiBridge,
  type HavixAuthBridge,
  type HavixB2bBridge,
  type HavixCartBridge,
  type HavixHostBridge,
  type HavixProductHit,
  type HavixStorageScope,
  type HavixToastBridge,
} from './types'

function host(): HavixHostBridge | undefined {
  return typeof window !== 'undefined' ? window.__HAVIX_HOST__ : undefined
}

let warned = false
function checkVersion(found: HavixHostBridge | undefined) {
  if (warned || !found || found.version >= HAVIX_HOST_VERSION) return
  warned = true
  console.warn(`[havix-host] a loja usa a ponte v${found.version} e o widget foi feito para a v${HAVIX_HOST_VERSION}: `
    + 'recursos novos caem nos dados de exemplo.')
}

/** true quando o widget roda numa loja de verdade (false no editor de paginas e no DevKit). */
export function hasHavixHost(): boolean {
  return !!host()
}

export function useHavixCart(): HavixCartBridge {
  const found = host()
  checkVersion(found)
  return found?.cart ?? mockCart
}

export function useHavixAuth(): HavixAuthBridge {
  const found = host()
  checkVersion(found)
  return found?.auth ?? mockAuth
}

export function useHavixB2b(): HavixB2bBridge {
  const found = host()
  checkVersion(found)
  return found?.b2b ?? mockB2b
}

export function useHavixToast(): HavixToastBridge {
  const found = host()
  checkVersion(found)
  return found?.toast ?? mockToast
}

/**
 * API da loja. Em loja com ponte antiga (v2) os metodos da v3 (catalog.byIds, installments) caem nos de exemplo em vez
 * de quebrar o widget.
 */
export function useHavixApi(): HavixApiBridge {
  const found = host()
  checkVersion(found)
  const api = found?.api
  if (!api) return mockApi
  if (typeof api.installments === 'function' && typeof api.catalog?.byIds === 'function') return api
  return {
    ...api,
    catalog: { ...api.catalog, byIds: api.catalog?.byIds ?? mockApi.catalog.byIds },
    installments: api.installments ?? (async () => null),
  }
}

/** Armazenamento do widget no navegador do visitante (o unico permitido). Namespace: o nome do widget. */
export function useHavixStorage(namespace: string, options?: { session?: boolean }): HavixStorageScope {
  const found = host()
  checkVersion(found)
  return (found?.storage ?? mockStorage).scope(namespace, options)
}

// ── Ajudantes ─────────────────────────────────────────────────────────────────

/** Centavos → "R$ 1.234,56". */
export function formatPrice(cents: number | null | undefined): string {
  return (Number(cents || 0) / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

/** Melhor URL de imagem de um produto da busca para o tamanho pedido. */
export function productImage(hit: Pick<HavixProductHit, 'imageFormats' | 'thumbnailUrl'>,
                             size: 'small' | 'medium' | 'large' = 'medium'): string {
  const formats = hit.imageFormats ?? {}
  const order = size === 'small' ? ['small', 'medium', 'large', 'original']
    : size === 'large' ? ['large', 'original', 'medium', 'small'] : ['medium', 'large', 'small', 'original']
  for (const key of order) if (formats[key]) return formats[key]
  return hit.thumbnailUrl ?? ''
}

/** Link da pagina do produto na loja. */
export function productUrl(product: { slug: string }): string {
  return `/product/${product.slug}`
}
