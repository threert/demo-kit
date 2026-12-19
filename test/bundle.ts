// The kit must bundle as plain browser ESM through esbuild (what `threert package`
// uses for a client's game.js) from both the sources and the published dist.
import { build } from 'esbuild'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
for (const entry of ['src/index.ts', 'dist/index.js']) {
  const result = await build({
    entryPoints: [join(root, entry)],
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    write: false,
    minify: true,
  })
  const code = result.outputFiles[0]!.text
  if (/\bimport\s*[{*"']/.test(code)) throw new Error(entry + ' still imports a module')
  console.log(`${entry}: ${(code.length / 1024).toFixed(1)} KiB minified`)
}
const types = readFileSync(join(root, 'dist/index.d.ts'), 'utf8')
for (const name of ['mountDemoKit', 'mountTwinStickControls', 'appFunnel', 'detectPlatform', 'insideThreeRT'])
  if (!types.includes(name)) throw new Error('dist/index.d.ts lacks ' + name)
console.log('ok')
