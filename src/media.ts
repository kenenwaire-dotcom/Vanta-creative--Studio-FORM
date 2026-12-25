declare global {
  interface Window {
    formMedia?: Record<string, string>
  }
}

// The portable edition supplies a local data URL map before the application starts.
export const ASSET_BASE =
  'https://www.gstatic.com/aistudio/starter-apps/assets/electric-luxury-car-showcase/'

export const media = (name: string): string =>
  window.formMedia?.[name] || ASSET_BASE + name + '.webp'
