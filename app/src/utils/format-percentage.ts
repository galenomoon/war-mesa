export function formatPercentage(probability: number) {
  if (probability > 0 && probability < 0.01) return '<1%'
  if (probability < 1 && probability > 0.99) return '>99%'
  return `${Math.round(probability * 100)}%`
}
