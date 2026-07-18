export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

export const getRiskColor = (risk) => {
  if (risk >= 80) return 'text-red-400'
  if (risk >= 50) return 'text-yellow-400'
  return 'text-green-400'
}
