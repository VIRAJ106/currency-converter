import { useState } from 'react'
import useCurrencyInfo from './hooks/useCurrencyinfo'
import { convertAmount, resolveCurrencyPair } from './rates'
import { currencyLabel } from './currencyLabels'
import { formatConvertedAmount, formatUnitRate } from './formatRates'
import './App.css'

const fallbackCurrencies = ['USD', 'INR', 'EUR']

function App() {
  const { state, retry } = useCurrencyInfo()
  const [amount, setAmount] = useState('1')
  const [preferredFrom, setFrom] = useState('USD')
  const [preferredTo, setTo] = useState('INR')
  const snapshot = state.snapshot ?? null
  const currencies = snapshot ? Object.keys(snapshot.rates).sort() : fallbackCurrencies
  const { from, to } = resolveCurrencyPair(currencies, preferredFrom, preferredTo)
  const numericAmount = amount.trim() === '' ? NaN : Number(amount)
  const result = snapshot ? convertAmount(numericAmount, from, to, snapshot.rates) : null
  const unitRate = snapshot ? convertAmount(1, from, to, snapshot.rates) : null

  function swap() {
    setFrom(to)
    setTo(from)
  }

  return (
    <main className="converter">
      <header>
        <p className="eyebrow">Exchange rates</p>
        <h1>Currency Converter</h1>
        <p>Convert between currencies using daily reference rates.</p>
      </header>
      <label htmlFor="amount">Amount</label>
      <input id="amount" type="number" min="0" step="any" value={amount}
        onChange={(event) => setAmount(event.target.value)} />
      <div className="currency-pair">
        <div>
          <label htmlFor="from">From</label>
          <select id="from" value={from} onChange={(event) => setFrom(event.target.value)}>
            {currencies.map(code => <option key={code} value={code}>{currencyLabel(code)}</option>)}
          </select>
        </div>
        <button className="swap" type="button" onClick={swap} aria-label="Swap currencies">⇄</button>
        <div>
          <label htmlFor="to">To</label>
          <select id="to" value={to} onChange={(event) => setTo(event.target.value)}>
            {currencies.map(code => <option key={code} value={code}>{currencyLabel(code)}</option>)}
          </select>
        </div>
      </div>
      <section className="result" aria-live="polite">
        {state.status === 'loading' && <p>{snapshot ? 'Refreshing exchange rates; showing previous reference rates.' : 'Loading exchange rates.'}</p>}
        {state.status === 'error' && <>
          <p role="alert">{state.message}{snapshot ? ' Showing previously loaded reference rates.' : ''}</p>
          <button type="button" className="retry" onClick={retry}>Try again</button>
        </>}
        {snapshot && (result === null
          ? <p>Enter a valid non-negative amount and choose available currencies.</p>
          : <>
            <p>Converted amount</p>
            <output>{formatConvertedAmount(result, to)}</output>
            {unitRate !== null && unitRate > 0 && <p className="updated">1 {from} = {formatUnitRate(unitRate)} {to}</p>}
            <p className="updated">Rates updated {new Date(snapshot.updatedAt).toLocaleString()}</p>
          </>)}
        {state.status === 'ready' && <button type="button" className="retry" onClick={retry}>Refresh rates</button>}
      </section>
      <footer>
        <a href="https://www.exchangerate-api.com">Rates By Exchange Rate API</a>
        <p>Indicative reference rates; actual transaction rates may differ.</p>
      </footer>
    </main>
  )
}

export default App
