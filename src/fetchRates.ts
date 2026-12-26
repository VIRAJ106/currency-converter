import { parseRates, type RateSnapshot } from './rates.ts'

const endpoint = 'https://open.er-api.com/v6/latest/USD'

export async function fetchRates(
  signal: AbortSignal,
  timeoutMs = 10_000,
  fetcher: typeof fetch = fetch,
): Promise<RateSnapshot> {
  const requestSignal = AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)])
  const response = await fetcher(endpoint, { signal: requestSignal })
  if (!response.ok) throw new Error('Exchange rates are temporarily unavailable')
  return parseRates(await response.json())
}
