import axios from 'axios'
const api = axios.create({ baseURL: '[placeholder.api](https://placeholder.api)' })

export const loginUser = async (payload) => Promise.resolve({ success: true, user: payload })
export const registerUser = async (payload) => Promise.resolve({ success: true, user: payload })
export const forgotPassword = async (payload) => Promise.resolve({ success: true, data: payload })

export default api
