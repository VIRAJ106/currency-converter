import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatConvertedAmount, formatUnitRate } from '../src/formatRates.ts'

test('distinguishes zero from amounts smaller than the currency minor unit', () => {
  assert.equal(formatConvertedAmount(0, 'USD', 'en-US'), '$0.00')
  assert.equal(formatConvertedAmount(0.00001, 'USD', 'en-US'), '< $0.01')
  assert.equal(formatConvertedAmount(18.123, 'USD', 'en-US'), '$18.12')
  assert.equal(formatConvertedAmount(0.25, 'JPY', 'en-US'), '< ¥1')
  assert.equal(formatConvertedAmount(0.0001, 'KWD', 'en-US'), '< KWD\u00a00.001')
})

test('formats unit rates to significant digits without erasing small rates', () => {
  assert.equal(formatUnitRate(0.000001234567, 'en-US'), '0.00000123457')
  assert.equal(formatUnitRate(83.123456, 'en-US'), '83.1235')
})
