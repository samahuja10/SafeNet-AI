export const getAnalytics = async () =>
  Promise.resolve({
    reportsByMonth: [
      { name: 'Jan', reports: 40, alerts: 24 },
      { name: 'Feb', reports: 55, alerts: 30 },
      { name: 'Mar', reports: 62, alerts: 35 },
      { name: 'Apr', reports: 80, alerts: 41 },
      { name: 'May', reports: 73, alerts: 39 },
      { name: 'Jun', reports: 90, alerts: 49 }
    ],
  })
