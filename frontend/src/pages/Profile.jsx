import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import useToast from '../hooks/useToast'
import { useApp } from '../context/AppContext'
import {
  changeMyPassword,
  getMyProfile,
  removeMyProfileImage,
  updateMyProfile,
  uploadMyProfileImage,
} from '../services/profileService'
import { isEmail, isPhone, isStrongPassword } from '../utils/validators'

const PREVIEW_PLACEHOLDER = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" rx="128" fill="%231e293b"/><circle cx="128" cy="96" r="42" fill="%233b82f6" fill-opacity="0.35"/><rect x="56" y="148" width="144" height="72" rx="36" fill="%233b82f6" fill-opacity="0.15"/></svg>'

export default function Profile() {
  const { user, setUser, showToast } = useApp()
  const toast = useToast()

  const token = useMemo(() => localStorage.getItem('token'), [])

  const [loading, setLoading] = useState(true)

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
  })

  const [originalForm, setOriginalForm] = useState(null)

  const [profileImagePreview, setProfileImagePreview] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [imageToRemove, setImageToRemove] = useState(false)

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  useEffect(() => {
    const bootstrap = async () => {
      try {
        setLoading(true)
        if (!token) return

        const data = await getMyProfile(token)
        if (data?.success && data?.user) {
          const u = data.user
          const patched = {
            ...user,
            id: u.id || user?.id,
            name: u.name || '',
            email: u.email || '',
            role: u.role,
            phone: user?.phone || '',
            avatar: u.profileImage || user?.avatar || '',
            profileImage: u.profileImage,
            memberSince: user?.memberSince,
            isVerified: u.isVerified,
            createdAt: u.createdAt,
          }
          setUser(patched)

          const nextForm = {
            name: u.name || '',
            email: u.email || '',
            phone: user?.phone || '',
          }
          setForm(nextForm)
          setOriginalForm(nextForm)
        }
      } catch (e) {
        showToast(e?.response?.data?.message || 'Failed to load profile', 'error')
      } finally {
        setLoading(false)
      }
    }

    bootstrap()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const currentAvatar = user?.avatar || user?.profileImage || PREVIEW_PLACEHOLDER

  const avatarSrc = profileImagePreview || (imageToRemove ? PREVIEW_PLACEHOLDER : currentAvatar)

  const handleCancel = () => {
    if (!originalForm) return
    setForm(originalForm)
    setSelectedFile(null)
    setProfileImagePreview(null)
    setImageToRemove(false)
    toast.info('Changes discarded')
  }

  const validateProfileFields = () => {
    const errors = {}
    if (!form.name?.trim()) errors.name = 'Name is required'
    if (!form.email?.trim() || !isEmail(form.email)) errors.email = 'Enter a valid email'
    if (!form.phone?.trim() || !isPhone(form.phone)) errors.phone = 'Enter a valid 10-digit phone number'
    return errors
  }

  const handleSave = async () => {
    try {
      const errors = validateProfileFields()
      if (Object.keys(errors).length) {
        const first = errors[Object.keys(errors)[0]]
        showToast(first, 'error')
        return
      }

      setLoading(true)

      // 1) Update core fields
      const updated = await updateMyProfile(token, {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
      })

      let updatedUser = updated?.user

      // 2) Handle image changes without duplicating upload logic
      //    If user selected a new file, upload it
      if (selectedFile) {
        const uploadRes = await uploadMyProfileImage(token, selectedFile)
        if (uploadRes?.user) updatedUser = uploadRes.user
      } else if (imageToRemove) {
        const removeRes = await removeMyProfileImage(token)
        if (removeRes?.user) updatedUser = removeRes.user
      }

      // 3) Update context + UI
      if (updatedUser) {
        const next = {
          ...user,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          profileImage: updatedUser.profileImage,
          avatar: updatedUser.profileImage,
        }
        setUser(next)
      }

      setOriginalForm({ ...form })
      setSelectedFile(null)
      setProfileImagePreview(null)
      setImageToRemove(false)

      showToast('Profile updated successfully', 'success')
    } catch (e) {
      showToast(e?.response?.data?.message || 'Failed to update profile', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveImage = () => {
    setSelectedFile(null)
    setProfileImagePreview(null)
    setImageToRemove(true)
  }

  const handlePasswordChange = async () => {
    try {
      const { currentPassword, newPassword, confirmPassword } = passwordForm

      if (!currentPassword) {
        showToast('Current password is required', 'error')
        return
      }
      if (!newPassword || !isStrongPassword(newPassword)) {
        showToast('New password must be at least 6 characters', 'error')
        return
      }
      if (confirmPassword !== newPassword) {
        showToast('Passwords do not match', 'error')
        return
      }

      setLoading(true)
      const res = await changeMyPassword(token, {
        currentPassword,
        newPassword,
      })

      if (res?.success) {
        showToast('Password updated successfully', 'success')
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      } else {
        showToast(res?.message || 'Failed to update password', 'error')
      }
    } catch (e) {
      showToast(e?.response?.data?.message || 'Failed to update password', 'error')
    } finally {
      setLoading(false)
    }
  }

  const canSave = Boolean(originalForm) && !loading

  const memberSince = user?.memberSince

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Professional Profile</h1>
        <Link to="/dashboard" className="btn-secondary">Back to Dashboard</Link>
      </div>

      <div className="glass rounded-2xl p-6">
        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <img
                src={avatarSrc}
                alt="Profile"
                className="h-28 w-28 rounded-full border-4 border-blue-500/40 object-cover"
              />
              <div className="absolute -bottom-2 left-1/2 w-full -translate-x-1/2">
                {selectedFile || imageToRemove ? (
                  <div className="flex justify-center gap-2">
                    {selectedFile && (
                      <button type="button" className="btn-primary" onClick={() => setImageToRemove(false)}>
                        Keep
                      </button>
                    )}
                    <button type="button" className="btn-secondary" onClick={handleRemoveImage}>
                      Remove
                    </button>
                  </div>
                ) : (
                  <button type="button" className="btn-secondary" onClick={() => document.getElementById('profile-image-input')?.click()}>
                    Upload
                  </button>
                )}
              </div>
            </div>

            <input
              id="profile-image-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (!file) return
                setImageToRemove(false)
                setSelectedFile(file)
                setProfileImagePreview(URL.createObjectURL(file))
              }}
            />

            <p className="text-center text-xs text-slate-400">Upload JPEG/PNG/WebP (max 10MB)</p>

            {(selectedFile || imageToRemove) && (
              <button type="button" className="btn-secondary w-full" onClick={handleCancel}>
                Cancel photo changes
              </button>
            )}
          </div>

          <div className="space-y-8">
            <div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">{form.name || user?.name}</h2>
                  <p className="text-slate-400">{user?.role || 'citizen'}</p>
                </div>
                <div className="rounded-full border border-blue-300/20 bg-blue-400/10 px-3 py-1 text-xs text-blue-200">
                  <span className="font-semibold">Member Since</span>
                  <span className="ml-2">{memberSince || '2026'}</span>
                </div>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm text-slate-300">Name</label>
                  <input
                    className="input w-full"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Your full name"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-slate-300">Email</label>
                  <input
                    className="input w-full"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="you@example.com"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-slate-300">Phone Number</label>
                  <input
                    className="input w-full"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="10-digit phone"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-slate-300">Role</label>
                  <input className="input w-full" value={user?.role || 'citizen'} readOnly />
                </div>
              </div>
            </div>

            <div className="grid gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 md:grid-cols-[1fr_340px]">
              <div className="space-y-3">
                <h3 className="text-lg font-semibold">Change Password</h3>
                <div>
                  <label className="mb-1 block text-sm text-slate-300">Current Password</label>
                  <input
                    type="password"
                    className="input w-full"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))}
                    placeholder="Enter current password"
                  />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm text-slate-300">New Password</label>
                    <input
                      type="password"
                      className="input w-full"
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
                      placeholder="Minimum 6 characters"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm text-slate-300">Confirm Password</label>
                    <input
                      type="password"
                      className="input w-full"
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                      placeholder="Re-enter new password"
                    />
                  </div>
                </div>

                <button type="button" className="btn-primary w-full md:w-auto" onClick={handlePasswordChange}>
                  Update Password
                </button>
              </div>

              <div className="space-y-3 md:pl-4">
                <h3 className="text-lg font-semibold">Save / Cancel</h3>
                <p className="text-sm text-slate-300">Use Save to persist changes. Cancel restores original values.</p>

                <div className="flex flex-col gap-3">
                  <button type="button" className="btn-primary" onClick={handleSave} disabled={!canSave}>
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button type="button" className="btn-secondary" onClick={handleCancel} disabled={loading}>
                    Cancel
                  </button>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-400">
                  Role is read-only.
                  <br />
                  Member Since is read-only.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

