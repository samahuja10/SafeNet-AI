export const detectCurrency = async (payload) =>
  Promise.resolve({
    success: true,
    result: {
      result: 'Suspicious',
      confidence: 84,
      suspiciousAreas: ['Watermark mismatch', 'Microtext blur'],
      ...payload,
    },
  })
