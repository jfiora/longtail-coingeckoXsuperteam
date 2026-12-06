import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { colors, fonts, typeScale } from '../theme/theme.ts'

const css = readFileSync(new URL('../global.css', import.meta.url), 'utf8')
const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
const hexes = new Set(
  Object.values(colors)
    .filter((value) => value.startsWith('#'))
    .map((value) => value.toLowerCase()),
)

test('the theme keeps the Receipts anchors from design/receipts/tokens.css', () => {
  assert.equal(colors.background, '#FFF8F7')
  assert.equal(colors.crimson, '#B81D2B')
  assert.equal(colors.primary, '#930019')
  assert.equal(colors.onSurface, '#271817')
})

test('every uniwind color in global.css matches the theme module', () => {
  const declared = [...css.matchAll(/--color-([a-z-]+):\s*(#[0-9a-f]{6});/gi)]
  assert.ok(declared.length > 0)
  const byName = new Map(Object.entries(colors).map(([name, value]) => [kebab(name), value.toLowerCase()]))
  for (const [, name, value] of declared) {
    assert.equal(value.toLowerCase(), byName.get(name), `--color-${name}`)
  }
})

test('heroui-native overrides use only Receipts colors', () => {
  const block = css.slice(css.indexOf('@layer theme'))
  const used = [...block.matchAll(/:\s*(#[0-9a-f]{6});/gi)].map((match) => match[1].toLowerCase())
  assert.ok(used.length > 0)
  for (const value of used) assert.ok(hexes.has(value), `${value} is not a Receipts color`)
})

test('uniwind font families are the ones the font loader registers', () => {
  const declared = [...css.matchAll(/--font-([a-z-]+):\s*'([^']+)';/g)]
  const byName = new Map(Object.entries(fonts).map(([name, value]) => [kebab(name), value]))
  assert.equal(declared.length, byName.size)
  for (const [, name, value] of declared) assert.equal(value, byName.get(name), `--font-${name}`)
})

test('the type scale follows tokens.css', () => {
  assert.deepEqual(
    [typeScale.labelSm.fontSize, typeScale.labelSm.lineHeight, typeScale.labelSm.letterSpacing],
    [11, 14, 0.3],
  )
  assert.deepEqual([typeScale.bodyMd.fontSize, typeScale.bodyMd.lineHeight], [14, 20])
  assert.deepEqual([typeScale.displayLgMobile.fontSize, typeScale.displayLgMobile.lineHeight], [28, 34])
  assert.equal(typeScale.titleMd.fontFamily, fonts.displaySemi)
  assert.equal(typeScale.monoMd.fontFamily, fonts.monoBold)
})

test('uniwind text sizes match the theme module', () => {
  const camel = (name: string) => name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())
  const sizes = [...css.matchAll(/--text-([a-z-]+?):\s*(\d+)px;\s*--text-\1--line-height:\s*(\d+)px;/g)]
  assert.ok(sizes.length > 0)
  for (const [, name, size, line] of sizes) {
    const style = typeScale[camel(name) as keyof typeof typeScale]
    assert.ok(style, `--text-${name} is not in typeScale`)
    assert.deepEqual([Number(size), Number(line)], [style.fontSize, style.lineHeight], `--text-${name}`)
  }
})
