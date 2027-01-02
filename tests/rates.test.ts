import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseRates, convertAmount, resolveCurrencyPair, parseAmount } from '../src/rates.ts'

const rates = { USD: 1, EUR: 0.8, INR: 80 }

test('converts between two non-USD currencies using cross rates', () => {
  assert.equal(convertAmount(2, 'EUR', 'INR', rates), 200)
  assert.equal(convertAmount(100, 'INR', 'EUR', rates), 1)
})
test('preserves zero and same-currency amounts', () => {
  assert.equal(convertAmount(0, 'USD', 'INR', rates), 0)
  assert.equal(convertAmount(42, 'EUR', 'EUR', rates), 42)
})
test('rejects invalid amounts, missing rates and overflow', () => {
  assert.equal(convertAmount(-1, 'USD', 'INR', rates), null)
  assert.equal(convertAmount(NaN, 'USD', 'INR', rates), null)
  assert.equal(convertAmount(1, 'USD', 'XYZ', rates), null)
  assert.equal(convertAmount(Number.MAX_VALUE, 'USD', 'INR', rates), null)
})
test('parses valid data without accepting invalid currency entries', () => {
  assert.deepEqual(parseRates({
    result: 'success', base_code: 'USD', time_last_update_unix: 1000,
    rates: { ...rates, BAD: -1, INVALID: 4, ZZZ: '8' },
  }), { rates, updatedAt: 1000000 })
})
test('rejects API errors and invalid bases', () => {
  assert.throws(() => parseRates({ result: 'error' }))
  assert.throws(() => parseRates({ result: 'success', base_code: 'EUR', rates, time_last_update_unix: 1000 }))
})

test('rejects invalid provider update timestamps and array-shaped rates', () => {
  const payload = { result: 'success', base_code: 'USD', rates }
  for (const timestamp of [undefined, null, '1000', NaN, Infinity, -1, 0, 1.5, 8_640_000_000_001]) {
    assert.throws(() => parseRates({ ...payload, time_last_update_unix: timestamp }))
  }
  assert.throws(() => parseRates({ ...payload, time_last_update_unix: 1000, rates: [] }))
})

test('keeps available preferences and provides visible fallbacks when currencies are missing', () => {
  const currencies = ['EUR', 'USD']
  assert.deepEqual(resolveCurrencyPair(currencies, 'USD', 'INR'), { from: 'USD', to: 'EUR' })
  assert.deepEqual(resolveCurrencyPair(currencies, 'EUR', 'USD'), { from: 'EUR', to: 'USD' })
  assert.deepEqual(resolveCurrencyPair(currencies, 'GBP', 'INR'), { from: 'USD', to: 'EUR' })
  assert.deepEqual(resolveCurrencyPair(['USD'], 'GBP', 'INR'), { from: 'USD', to: 'USD' })
  assert.deepEqual(resolveCurrencyPair(currencies, 'EUR', 'EUR'), { from: 'EUR', to: 'EUR' })
})

test('accepts explicit zero and decimals but rejects empty or invalid amounts', () => {
  assert.equal(parseAmount('0'), 0)
  assert.equal(parseAmount('0.125'), 0.125)
  assert.equal(parseAmount('1e3'), 1000)
  for (const invalid of ['', ' ', '-1', '1e999', 'NaN', 'not a number']) {
    assert.equal(parseAmount(invalid), null)
  }
})
