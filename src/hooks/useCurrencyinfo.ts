import { useEffect, useState } from 'react'
import { parseRates, type RateSnapshot } from '../rates'

type RateState =
  | { status: 'loading' }
  | { status: 'ready'; snapshot: RateSnapshot }
  | { status: 'error'; message: string }

// A single USD snapshot supplies cross-rates for every currency pair.
const endpoint = 'https://open.er-api.com/v6/latest/USD'

export default function useCurrencyInfo(): RateState {
  const [state, setState] = useState<RateState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    async function loadRates() {
      try {
        const response = await fetch(endpoint, { signal: controller.signal })
        if (!response.ok) throw new Error('Exchange rates are temporarily unavailable')
        const snapshot = parseRates(await response.json())
        if (!controller.signal.aborted) setState({ status: 'ready', snapshot })
      } catch {
        if (!controller.signal.aborted) {
          setState({ status: 'error', message: 'Could not load exchange rates. Please try reloading.' })
        }
      }
    }

    void loadRates()
    return () => controller.abort()
  }, [])

  return state
}
