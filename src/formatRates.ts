/** Keep positive amounts below the currency's displayed precision distinguishable from zero. */
export function formatConvertedAmount(amount: number, currency: string, locale?: string): string {
  const formatter = new Intl.NumberFormat(locale, { style: 'currency', currency })
  const minorUnit = 10 ** -formatter.resolvedOptions().maximumFractionDigits!
  return amount > 0 && amount < minorUnit
    ? '< ' + formatter.format(minorUnit)
    : formatter.format(amount)
}

/** Show small positive unit rates without rounding them to zero. */
export function formatUnitRate(rate: number, locale?: string): string {
  return new Intl.NumberFormat(locale, { maximumSignificantDigits: 6 }).format(rate)
}
