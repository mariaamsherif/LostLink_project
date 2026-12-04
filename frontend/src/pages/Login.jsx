
import { useState } from 'react'
import './Auth.css'

function Login({ onRegisterClick, onSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const response = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Login failed')
        return
      }

      localStorage.setItem('token', data.token)
      setMessage('Login successful!')

      if (onSuccess) onSuccess()
    } catch (error) {
      setMessage('Could not connect to the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleLogin}>
        <h1>Welcome Back</h1>
        <p>Log in to your LostLink account.</p>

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
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {message && <div className="auth-message">{message}</div>}

        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? 'Logging In...' : 'Log In'}
        </button>

        <div className="auth-switch">
          Don't have an account?{' '}
          <button type="button" onClick={onRegisterClick}>
            Sign Up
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

export default Login
