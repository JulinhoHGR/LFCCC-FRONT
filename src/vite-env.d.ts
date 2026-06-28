/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_SERVER_URL?: string;
  readonly VITE_API_TIMEOUT?: string;
  readonly VITE_ENABLE_OFFLINE_FALLBACK?: string;
  readonly VITE_APP_NAME?: string;
  readonly VITE_ENABLE_ANALYTICS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
