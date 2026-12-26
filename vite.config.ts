import { existsSync } from 'node:fs'
import { defineConfig } from 'vitest/config'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** Link previews need a full address. Vercel gives the site's address while it builds. */
const site = process.env.VERCEL_PROJECT_PRODUCTION_URL
const fullAddress: Plugin = {
  name: 'full-address',
  transformIndexHtml: (html) => (site ? html.replace(/(property="og:image" content=")\//, `$1https://${site}/`) : html),
}

/** Asks for the fonts of the first screen together with the code, instead of after it. */
const earlyFonts: Plugin = {
  name: 'early-fonts',
  enforce: 'post',
  transformIndexHtml: {
    order: 'post',
    handler: (_, { bundle }) =>
      Object.keys(bundle ?? {})
        .filter((file) => /(amiri-quran-arabic|hind-siliguri-bengali)-(400|700)-.*\.woff2$/.test(file))
        .map((file) => ({ tag: 'link', injectTo: 'head-prepend' as const, attrs: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: true, href: `${base}${file}` } })),
  },
  configResolved: (config) => { base = config.base },
}
let base = '/'

export default defineConfig({
  define: { __CHARACTER_MODEL__: JSON.stringify(existsSync('public/models/character.glb')) },
  plugins: [react(), tailwindcss(), fullAddress, earlyFonts],
  test: { include: ['src/**/*.test.ts'] },
})
