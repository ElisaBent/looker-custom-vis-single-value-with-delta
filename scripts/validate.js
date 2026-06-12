const fs = require('fs')
const path = require('path')
const vm = require('vm')

const bundlePath = path.join(__dirname, '..', 'docs', 'looker_kpi_single_value_tile.js')
const code = fs.readFileSync(bundlePath, 'utf8')

const required = [
  'kpi_single_value_tile',
  'color_by_sign',
  'clearErrors',
  'addError',
  'is-hidden',
  'looker.plugins.visualizations.add',
]

for (const token of required) {
  if (!code.includes(token)) {
    console.error(`Missing expected token in bundle: ${token}`)
    process.exit(1)
  }
}

let registeredViz = null
global.looker = {
  plugins: {
    visualizations: {
      add(viz) {
        registeredViz = viz
      },
    },
  },
}

function makeElement() {
  const nodes = new Map()
  let id = 0

  function parseHtml(html) {
    const title = { textContent: '', className: '', classList: { add() {}, remove() {} } }
    const value = { textContent: '' }
    const comparisonValue = { textContent: '', className: '' }
    const comparisonLabel = { textContent: '', className: '', classList: { add() {}, remove() {} } }
    nodes.set('.kpi-title', title)
    nodes.set('.kpi-value', value)
    nodes.set('.kpi-comparison-value', comparisonValue)
    nodes.set('.kpi-comparison-label', comparisonLabel)
    return {
      innerHTML: html,
      style: {},
      querySelector(selector) {
        return nodes.get(selector) || null
      },
    }
  }

  return parseHtml('')
}

vm.runInThisContext(code, { filename: bundlePath })

if (!registeredViz) {
  console.error('Visualization did not register')
  process.exit(1)
}

const element = makeElement()
const ctx = {
  clearErrors() {},
  addError(err) {
    if (!global.errors) global.errors = []
    global.errors.push(err)
  },
}

registeredViz.create.call(ctx, element)
registeredViz.updateAsync.call(
  ctx,
  [{ primary: { value: 111823, rendered: '111,823' }, delta: { value: -11182, rendered: '-11,182' } }],
  element,
  { custom_title: 'Subscribers', color_by_sign: true },
  {
    fields: {
      measure_like: [
        { name: 'primary', label: 'Subscribers' },
        { name: 'delta', label: 'Change' },
      ],
    },
  },
  {},
  () => {}
)

const comparisonNode = element.querySelector('.kpi-comparison-value')
if (!comparisonNode.className.includes('kpi-negative')) {
  console.error('Expected negative delta to use kpi-negative class')
  process.exit(1)
}

registeredViz.updateAsync.call(
  ctx,
  [{ only: { value: 1 } }],
  element,
  {},
  { fields: { measure_like: [{ name: 'only', label: 'Only' }] } },
  {},
  () => {}
)

if (!global.errors || global.errors.length === 0) {
  console.error('Expected addError for single-measure query')
  process.exit(1)
}

const titleAfterError = element.querySelector('.kpi-title')
if (!titleAfterError) {
  console.error('DOM should remain intact after addError')
  process.exit(1)
}

console.log('Validation passed: bundle structure, sign-based colors, and error recovery OK')
