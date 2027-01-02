export type RateSnapshot = {
  rates: Record<string, number>
  updatedAt: number
}

// Accept only the documented USD-based response and usable exchange rates.
export function parseRates(payload: unknown): RateSnapshot {
  if (typeof payload !== 'object' || payload === null) throw new Error('Invalid rate response')
  const response = payload as Record<string, unknown>
  if (response.result !== 'success' || response.base_code !== 'USD' ||
      typeof response.rates !== 'object' || response.rates === null || Array.isArray(response.rates) ||
      typeof response.time_last_update_unix !== 'number' ||
      !Number.isSafeInteger(response.time_last_update_unix) ||
      response.time_last_update_unix <= 0 || response.time_last_update_unix > 8_640_000_000_000) {
    throw new Error('Exchange rates are unavailable')
  }
  const rates: Record<string, number> = {}
  for (const [code, value] of Object.entries(response.rates)) {
    if (/^[A-Z]{3}$/.test(code) && typeof value === 'number' &&
        Number.isFinite(value) && value > 0) rates[code] = value
  }
  if (rates.USD !== 1) throw new Error('Invalid USD exchange rate')
  return { rates, updatedAt: response.time_last_update_unix * 1000 }
}

export function convertAmount(
  amount: number, from: string, to: string, rates: Readonly<Record<string, number>>,
): number | null {
  if (!Number.isFinite(amount) || amount < 0) return null
  const source = rates[from]
  const target = rates[to]
  if (!Number.isFinite(source) || source <= 0 ||
      !Number.isFinite(target) || target <= 0) return null
  const result = amount * (target / source)
  return Number.isFinite(result) ? result : null
}

// Keep select values and conversion inputs aligned if the provider omits a currency.
export function resolveCurrencyPair(currencies: readonly string[], preferredFrom: string, preferredTo: string) {
  const from = currencies.includes(preferredFrom)
    ? preferredFrom
    : currencies.includes('USD') ? 'USD' : currencies[0] ?? ''
  const to = currencies.includes(preferredTo)
    ? preferredTo
    : currencies.find(code => code !== from) ?? from
  return { from, to }
}

// Distinguish missing/negative/invalid input from a valid zero.
export function parseAmount(text: string): number | null {
  if (text.trim() === '') return null
  const value = Number(text)
  return Number.isFinite(value) && value >= 0 ? value : null
}
