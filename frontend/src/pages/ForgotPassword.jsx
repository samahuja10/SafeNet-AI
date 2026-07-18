import { useState } from 'react'
import { validateForgotPassword } from '../utils/validators'
import { useApp } from '../context/AppContext'

export default function ForgotPassword() {
  const { showToast } = useApp()
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState({})

  const handleSubmit = (e) => {
    e.preventDefault()
    const validation = validateForgotPassword({ email })
    setErrors(validation)
    if (Object.keys(validation).length) return
    showToast('Password reset link sent')
    setEmail('')
  }

  return (
    <section className="section py-16">
      <div className="glass mx-auto max-w-md rounded-3xl p-8">
        <h1 className="text-3xl font-bold">Forgot Password</h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="email"
            className="input"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {errors.email && <p className="text-sm text-red-400">{errors.email}</p>}
          <button className="btn-primary w-full">Send Reset Link</button>
        </form>
      </div>
    </section>
  )
}
