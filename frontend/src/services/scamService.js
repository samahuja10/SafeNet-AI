export const analyzeScam = async (payload) =>
  Promise.resolve({
    success: true,
    result: {
      risk: 78,
      confidence: 89,
      keywords: ['bank', 'OTP', 'verify now'],
      action: 'Do not share OTP. Block the number and report immediately.',
      ...payload,
    },
  })
