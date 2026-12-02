// GERADO de @havix/widget-sdk 3.0.0 (HavixFront/packages/widget-sdk). Nao edite aqui: mude no SDK e rode
// node packages/widget-sdk/scripts/sync-devkit.mjs <HavixDevKit>

// @havix/widget-sdk: contrato e ferramentas para widgets proprios da loja Havix.
export * from './types'
export * from './host'
export { createWidgetStorage, memoryStorageArea, MAX_KEYS_PER_NAMESPACE, MAX_VALUE_CHARS, WIDGET_STORAGE_PREFIX } from './storage'
export type { WidgetStorageBridge, WidgetStorageScope, WidgetStorageSetOptions } from './storage'
export {
  mockHost, mockApi, mockCart, mockAuth, mockB2b, mockToast, mockStorage, MOCK_PRODUCTS, MOCK_CATEGORIES, MOCK_REVIEWS,
  setMockCustomer, setMockB2b, clearMockCart,
} from './mocks'
