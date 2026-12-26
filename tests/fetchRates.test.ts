import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fetchRates } from '../src/fetchRates.ts'

const data = {
  result: 'success', base_code: 'USD', time_last_update_unix: 1000,
  rates: { USD: 1, INR: 80 },
}

test('loads and validates the daily USD snapshot', async () => {
  const mock: typeof fetch = async (url, options) => {
    assert.equal(url, 'https://open.er-api.com/v6/latest/USD')
    assert.ok(options?.signal)
    return Response.json(data)
  }
  assert.deepEqual(await fetchRates(new AbortController().signal, 1000, mock), {
    rates: data.rates, updatedAt: 1000000,
  })
})

test('rejects HTTP failures and malformed JSON responses', async () => {
  const signal = new AbortController().signal
  await assert.rejects(fetchRates(signal, 1000, async () => new Response('', { status: 503 })))
  await assert.rejects(fetchRates(signal, 1000, async () => Response.json({ result: 'error' })))
})

const slowFetch: typeof fetch = async (_url, options) => new Promise((resolve, reject) => {
  const signal = options?.signal
  const timer = setTimeout(() => resolve(Response.json(data)), 1000)
  const abort = () => {
    clearTimeout(timer)
    reject(signal?.reason)
  }
  if (signal?.aborted) abort()
  else signal?.addEventListener('abort', abort, { once: true })
})

test('times out a stalled request', async () => {
  await assert.rejects(fetchRates(new AbortController().signal, 5, slowFetch), { name: 'TimeoutError' })
})

test('cancels an obsolete request when its owner aborts', async () => {
  const controller = new AbortController()
  const result = fetchRates(controller.signal, 1000, slowFetch)
  controller.abort()
  await assert.rejects(result, { name: 'AbortError' })
})
