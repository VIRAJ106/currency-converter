import { test } from 'node:test'
import assert from 'node:assert/strict'
import { currencyLabel } from '../src/currencyLabels.ts'

test('labels common currencies with their codes and names', () => {
  assert.equal(currencyLabel('USD'), 'USD - US Dollar')
  assert.equal(currencyLabel('INR'), 'INR - Indian Rupee')
  assert.equal(currencyLabel('EUR'), 'EUR - Euro')
})

test('keeps unknown or invalid provider codes visible without throwing', () => {
  assert.equal(currencyLabel('ZZZ'), 'ZZZ')
  assert.equal(currencyLabel('INVALID'), 'INVALID')
})
