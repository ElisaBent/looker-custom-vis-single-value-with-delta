const esbuild = require('esbuild')
const fs = require('fs')
const path = require('path')

const outDir = path.resolve(__dirname, '..', 'dist')
const docsDir = path.resolve(__dirname, '..', 'docs')
const outfile = 'looker_kpi_single_value_tile.js'

fs.mkdirSync(outDir, { recursive: true })
fs.mkdirSync(docsDir, { recursive: true })

esbuild.build({
  entryPoints: ['src/looker_kpi_single_value_tile.js'],
  bundle: true,
  minify: false,
  format: 'iife',
  outfile: path.join(outDir, outfile),
  target: ['es2018'],
}).then(() => {
  fs.copyFileSync(path.join(outDir, outfile), path.join(docsDir, outfile))
  console.log(`Built ${outfile} -> dist/ and docs/`)
}).catch(() => process.exit(1))
