import { useEffect, useState } from 'react'
import { type RateSnapshot } from '../rates'
import { fetchRates } from '../fetchRates'

type RateState =
  | { status: 'loading'; snapshot?: RateSnapshot }
  | { status: 'ready'; snapshot: RateSnapshot }
  | { status: 'error'; message: string; snapshot?: RateSnapshot }

export default function useCurrencyInfo() {
  const [state, setState] = useState<RateState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadRates() {
      try {
        const snapshot = await fetchRates(controller.signal)
        if (!controller.signal.aborted) setState({ status: 'ready', snapshot })
      } catch (error) {
        if (!controller.signal.aborted) {
          const message = error instanceof DOMException && error.name === 'TimeoutError'
            ? 'The exchange-rate request timed out.'
            : 'Could not load exchange rates.'
          setState(previous => ({ status: 'error', message, snapshot: previous.snapshot }))
        }
      }
    }

    void loadRates()
    return () => controller.abort()
  }, [attempt])

  function retry() {
    setState(previous => ({ status: 'loading', snapshot: previous.snapshot }))
    setAttempt(previous => previous + 1)
  }

  return { state, retry }
}
