
import { useEffect, useState } from 'react'
import './Account.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

function Account({ onBack }) {
  const [user, setUser] = useState(null)
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const token = localStorage.getItem('token')
  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    loadAccount()
  }, [])

  const loadAccount = async () => {
    try {
      const response = await fetch(`${API_URL}/api/users/me`, { headers })
      const data = await response.json()

      if (!response.ok) throw new Error(data.message)

      setUser(data)
      setName(data.name || '')
      setUsername(data.username || '')
      setPreview(data.profilePicture || '')
    } catch (err) {
      setError(err.message || 'Could not load account')
    }
  }

  const saveProfile = async () => {
    setMessage('')
    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/api/users/me`, {
        method: 'PATCH',
        headers: {
          ...headers,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, username })
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.message)

      setUser(data)
      setMessage('Profile updated successfully!')
    } catch (err) {
      setError(err.message || 'Could not update profile')
    } finally {
      setLoading(false)
    }
  }

  const uploadPicture = async () => {
    if (!image) return

    setMessage('')
    setError('')
    setLoading(true)

    try {
      const formData = new FormData()
      formData.append('profilePicture', image)

      const response = await fetch(`${API_URL}/api/users/profile-picture`, {
        method: 'PATCH',
        headers,
        body: formData
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.message)

      setUser(data)
      setPreview(data.profilePicture)
      setImage(null)
      setMessage('Profile picture updated!')
    } catch (err) {
      setError(err.message || 'Could not upload picture')
    } finally {
      setLoading(false)
    }
  }

  const changePassword = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/api/users/change-password`, {
        method: 'PATCH',
        headers: {
          ...headers,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ currentPassword, newPassword })
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.message)

      setCurrentPassword('')
      setNewPassword('')
      setShowPassword(false)
      setMessage('Password changed successfully!')
    } catch (err) {
      setError(err.message || 'Could not change password')
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <main className="account-page">
        <p>{error || 'Loading account...'}</p>
        <button className="account-back" onClick={onBack}>← Back to Home</button>
      </main>
    )
  }

  return (
    <main className="account-page">
      <div className="account-container">
        <button className="account-back" onClick={onBack}>
          ← Back to Home
        </button>

        <div className="account-heading">
          <h1>My Account</h1>
          <p>Manage your LostLink profile and account details.</p>
        </div>

        {error && <p className="account-error">{error}</p>}
        {message && <p className="account-success">{message}</p>}

        <section className="account-card">
          <h2>Profile Information</h2>

          <div className="profile-picture-section">
            <img
              src={preview || 'https://placehold.co/120x120?text=Profile'}
              alt="Profile"
              className="profile-picture"
            />

            <div className="picture-controls">
              <label htmlFor="profile-upload" className="upload-label">
                Choose Photo
              </label>

              <input
                id="profile-upload"
                className="profile-file-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const selected = e.target.files[0]
                  if (selected) {
                    setImage(selected)
                    setPreview(URL.createObjectURL(selected))
                  }
                }}
              />

              {image && <span className="selected-file">{image.name}</span>}

              <button
                type="button"
                className="account-small-btn"
                onClick={uploadPicture}
                disabled={!image || loading}
              >
                Upload Picture
              </button>
            </div>
          </div>

          <label>Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Username <span className="optional-label">(Optional)</span></label>
          <input
            type="text"
            value={username}
            placeholder="Choose a username (optional)"
            onChange={(e) => setUsername(e.target.value)}
          />

          <label>Email Address</label>
          <input type="email" value={user.email} disabled />

          <button
            className="account-save"
            onClick={saveProfile}
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </section>

        <section className="account-card password-card">
          <h2>Account Security</h2>

          <p>Keep your account secure by updating your password.</p>

          <button
            type="button"
            className="account-save"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? 'Cancel' : 'Change Password'}
          </button>

          {showPassword && (
            <form onSubmit={changePassword} className="password-form">
              <label>Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />

              <label>New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                required
              />

              <button
                type="submit"
                className="account-save"
                disabled={loading}
              >
                {loading ? 'Updating...' : 'Save New Password'}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  )
}

export default Account
