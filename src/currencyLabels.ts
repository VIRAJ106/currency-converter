const names = new Intl.DisplayNames(['en'], { type: 'currency', fallback: 'none' })

export function currencyLabel(code: string): string {
  if (!/^[A-Z]{3}$/.test(code)) return code
  const name = names.of(code)
  return name && name !== code ? code + ' - ' + name : code
}
