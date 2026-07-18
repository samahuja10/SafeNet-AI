import axios from 'axios'

const apiBase = 'http://localhost:5000'

export const getMyProfile = async (token) => {
  const { data } = await axios.get(`${apiBase}/api/profile`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  return data
}

export const updateMyProfile = async (token, payload) => {
  const { data } = await axios.put(`${apiBase}/api/profile`, payload, {
    headers: { Authorization: `Bearer ${token}` },
  })
  return data
}

export const changeMyPassword = async (token, payload) => {
  const { data } = await axios.put(`${apiBase}/api/profile/change-password`, payload, {
    headers: { Authorization: `Bearer ${token}` },
  })
  return data
}

export const uploadMyProfileImage = async (token, file) => {
  const formData = new FormData()
  formData.append('image', file)

  const { data } = await axios.post(`${apiBase}/api/profile/upload-image`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'multipart/form-data',
    },
  })

  return data
}

export const removeMyProfileImage = async (token) => {
  const { data } = await axios.delete(`${apiBase}/api/profile/remove-image`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  return data
}

