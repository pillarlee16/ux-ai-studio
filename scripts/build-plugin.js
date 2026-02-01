import { config } from 'dotenv'
import { build } from 'esbuild'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Load .env file
config({ path: resolve(__dirname, '../.env') })

const SITE_URL = process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000'

console.log(`Building plugin with SITE_URL: ${SITE_URL}`)

await build({
  entryPoints: ['plugin/src/code.ts'],
  bundle: true,
  outfile: 'plugin/dist/code.js',
  platform: 'neutral',
  target: 'es2017',
  define: {
    SITE_URL: JSON.stringify(SITE_URL)
  }
})

console.log('✓ Plugin built successfully')
