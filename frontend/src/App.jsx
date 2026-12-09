
import { useState } from 'react'
import './App.css'
import './pages/Claims.css'
import Messages from './pages/Messages'
import SubmitClaim from './pages/SubmitClaim'
import ClaimsReview from './pages/ClaimsReview'
import Login from './pages/Login'
import Register from './pages/Register'
import SubmitItemReport from './pages/SubmitItemReport'
import Matches from './pages/Matches'
import MyReports from './pages/MyReports'

function App() {
  const [showMessages, setShowMessages] = useState(false)
  const [showMatches, setShowMatches] = useState(false)
  const [showItemReport, setShowItemReport] = useState(false)
  const [showMyReports, setShowMyReports] = useState(false)
  const [claimPage, setClaimPage] = useState(null)
  const [authPage, setAuthPage] = useState(null)

  const returnHome = () => {
    setAuthPage(null)
  }

  if (authPage === 'login') {
    return (
      <Login
        onRegisterClick={() => setAuthPage('register')}
        onSuccess={returnHome}
      />
    )
  }

  if (authPage === 'register') {
    return (
      <Register
        onLoginClick={() => setAuthPage('login')}
        onSuccess={returnHome}
      />
    )
  }

  if (claimPage) {
    return (
      <div>
        <button
          onClick={() => setClaimPage(null)}
          style={{ margin: '20px', padding: '10px 20px', cursor: 'pointer' }}
        >
          ← Back to Home
        </button>
        {claimPage === 'submit' ? <SubmitClaim /> : <ClaimsReview />}
      </div>
    )
  }

  if (showItemReport) {
    return <SubmitItemReport onBack={() => setShowItemReport(false)} />
  }

  if (showMyReports) {
    return <MyReports onBack={() => setShowMyReports(false)} />
  }

  if (showMessages || showMatches) {
    return (
      <div>
        <button
          onClick={() => {
            setShowMessages(false)
            setShowMatches(false)
          }}
          style={{ margin: '20px', padding: '10px 20px', cursor: 'pointer' }}
        >
          ← Back to Home
        </button>
        {showMessages && <Messages />}
        {showMatches && <Matches />}
      </div>
    )
  }

  return (
    <div className="app">
      <header className="navbar">
        <h1 className="logo">LostLink<span>.</span></h1>

        <nav>
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#how-it-works">How It Works</a>

          <button onClick={() => setShowMessages(true)}>Messages</button>
          <button onClick={() => setClaimPage('submit')}>Submit Claim</button>
          <button onClick={() => setClaimPage('review')}>Claims Review</button>
          <button onClick={() => setShowItemReport(true)}>Submit Item Report</button>
          <button onClick={() => setShowMyReports(true)}>My Reports</button>
          <button onClick={() => setShowMatches(true)}>Potential Matches</button>
        </nav>

        <div className="nav-buttons">
          <button className="login-btn" onClick={() => setAuthPage('login')}>
            Log In
          </button>
          <button className="signup-btn" onClick={() => setAuthPage('register')}>
            Sign Up
          </button>
        </div>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-content">
            <p className="welcome">WELCOME TO LOSTLINK</p>
            <h2>
              Lost something?
              <br />
              <span>Let's find it.</span>
            </h2>

            <p className="description">
              LostLink connects students across campus to report lost items,
              find missing belongings, and return items to their owners.
            </p>

            <div className="hero-buttons">
              <button
                className="primary-btn"
                onClick={() => setShowItemReport(true)}
              >
                Report Lost Item
              </button>

              <button className="secondary-btn">
                Explore Found Items
              </button>
            </div>
          </div>

          <div className="hero-card">
            <div className="search-icon">⌕</div>
            <h3>Your campus. Connected.</h3>
            <p>One community helping each other find what matters.</p>

            <div className="item-example">
              <span>🎒</span>
              <div>
                <strong>Lost backpack</strong>
                <small>Recently reported</small>
              </div>
              <span className="status">Searching</span>
            </div>

            <div className="item-example">
              <span>🔑</span>
              <div>
                <strong>Set of keys</strong>
                <small>Recently found</small>
              </div>
              <span className="status found">Found</span>
            </div>
          </div>
        </section>

        <section className="features" id="about">
          <h2>Find it. Report it. Return it.</h2>
          <p>Making campus life easier, one recovered item at a time.</p>

          <div className="feature-grid">
            <article className="feature-card">
              <span>📢</span>
              <h3>Report Lost Items</h3>
              <p>Tell the campus community what you have lost.</p>
            </article>

            <article className="feature-card">
              <span>🔎</span>
              <h3>Browse Found Items</h3>
              <p>Explore items reported by other students.</p>
            </article>

            <article className="feature-card">
              <span>💬</span>
              <h3>Connect & Recover</h3>
              <p>Communicate with other students to return belongings.</p>
              <button onClick={() => setShowMessages(true)}>
                Open Messages
              </button>
            </article>
          </div>
        </section>
      </main>

      <footer>
        <p>© 2026 LostLink. Connecting our campus community.</p>
      </footer>
    </div>
  )
}

export default App
