export const isEmail = (value) => /\S+@\S+\.\S+/.test(value)
export const isPhone = (value) => /^[6-9]\d{9}$/.test(value)
export const isStrongPassword = (value) => value.length >= 6

export const validateLogin = ({ email, password }) => {
  const errors = {}
  if (!email) errors.email = 'Email is required'
  else if (!isEmail(email)) errors.email = 'Invalid email address'
  if (!password) errors.password = 'Password is required'
  return errors
}

export const validateRegister = ({ fullName, email, phone, password, confirmPassword, role }) => {
  const errors = {}
  if (!fullName) errors.fullName = 'Full name is required'
  if (!email) errors.email = 'Email is required'
  else if (!isEmail(email)) errors.email = 'Invalid email address'
  if (!phone) errors.phone = 'Phone is required'
  else if (!isPhone(phone)) errors.phone = 'Enter a valid 10-digit phone number'
  if (!password) errors.password = 'Password is required'
  else if (!isStrongPassword(password)) errors.password = 'Password must be at least 6 characters'
  if (!confirmPassword) errors.confirmPassword = 'Please confirm your password'
  else if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match'
  if (!role) errors.role = 'Please select a role'
  return errors
}

export const validateForgotPassword = ({ email }) => {
  const errors = {}
  if (!email) errors.email = 'Email is required'
  else if (!isEmail(email)) errors.email = 'Invalid email address'
  return errors
}

export const validateFraudReport = ({ reportType, title, description, location }) => {
  const errors = {}
  if (!reportType) errors.reportType = 'Report type is required'
  if (!title) errors.title = 'Title is required'
  if (!description) errors.description = 'Description is required'
  if (!location) errors.location = 'Location is required'
  return errors
}
