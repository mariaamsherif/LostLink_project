
import { useState } from 'react'
import './Auth.css'

function Register({ onLoginClick, onSuccess }) {
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const response = await fetch('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, username, email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Registration failed')
        return
      }

      localStorage.setItem('token', data.token)
      setMessage('Registration successful!')

      if (onSuccess) onSuccess()
    } catch (error) {
      setMessage('Could not connect to the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleRegister}>
        <h1>Create Account</h1>
        <p>Join the LostLink campus community.</p>

        <label>Full Name</label>
        <input
          type="text"
          placeholder="Enter your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <label>Username</label>
        <input
          type="text"
          placeholder="Choose a username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <label>Email Address</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Create a password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {message && <div className="auth-message">{message}</div>}

        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? 'Creating Account...' : 'Sign Up'}
        </button>

        <div className="auth-switch">
          Already have an account?{' '}
          <button type="button" onClick={onLoginClick}>
            Log In
          </button>
        </div>

        <button
          type="button"
          className="auth-back"
          onClick={onSuccess}
        >
          Back to Home
        </button>
      </form>
    </div>
  )
}

export default Register
