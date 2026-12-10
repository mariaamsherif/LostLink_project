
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
import FoundItems from './pages/FoundItems'
import Account from './pages/Account'

function App() {
  const [showMessages, setShowMessages] = useState(false)
  const [showMatches, setShowMatches] = useState(false)
  const [showItemReport, setShowItemReport] = useState(false)
  const [showMyReports, setShowMyReports] = useState(false)
  const [showFoundItems, setShowFoundItems] = useState(false)
  const [showAccount, setShowAccount] = useState(false)
  const [claimPage, setClaimPage] = useState(null)
  const [authPage, setAuthPage] = useState(null)

  const isLoggedIn = Boolean(localStorage.getItem('token'))

  const returnHome = () => {
    setAuthPage(null)
    goHome()
  }

  const goHome = () => {
    setShowMessages(false)
    setShowMatches(false)
    setShowItemReport(false)
    setShowMyReports(false)
    setShowFoundItems(false)
    setShowAccount(false)
    setClaimPage(null)
  }

  const openMessages = () => {
    goHome()
    setShowMessages(true)
  }

  const openMatches = () => {
    goHome()
    setShowMatches(true)
  }

  const openAccount = () => {
    goHome()
    setShowAccount(true)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    goHome()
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
        <button className="back-home-btn" onClick={goHome}>
          ← Back to Home
        </button>
        {claimPage === 'submit' ? <SubmitClaim /> : <ClaimsReview />}
      </div>
    )
  }

  if (showAccount) {
    return <Account onBack={goHome} />
  }

  if (showItemReport) {
    return <SubmitItemReport onBack={goHome} />
  }

  if (showMyReports) {
    return <MyReports onBack={goHome} />
  }

  if (showFoundItems) {
    return <FoundItems onBack={goHome} />
  }

  if (showMessages) {
    return (
      <div>
        <button className="back-home-btn" onClick={goHome}>
          ← Back to Home
        </button>
        <Messages />
      </div>
    )
  }

  if (showMatches) {
    return (
      <div>
        <button className="back-home-btn" onClick={goHome}>
          ← Back to Home
        </button>
        <Matches onOpenMessages={openMessages} />
      </div>
    )
  }

  return (
    <div className="app">
      <header className="navbar">
        <h1 className="logo" id="project-name">
          LostLink<span>.</span>
        </h1>

        <nav>
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#how-it-works">How It Works</a>

          <button onClick={openMessages}>Messages</button>
          <button onClick={() => setClaimPage('submit')}>Submit Claim</button>
          <button onClick={() => setClaimPage('review')}>Claims Review</button>
          <button onClick={() => setShowItemReport(true)}>Submit Item Report</button>
          <button onClick={() => setShowMyReports(true)}>My Reports</button>
          <button onClick={openMatches}>Potential Matches</button>
        </nav>

        <div className="nav-buttons">
          {isLoggedIn ? (
            <>
              <button className="login-btn" onClick={openAccount}>
                My Account
              </button>
              <button className="signup-btn" onClick={handleLogout}>
                Log Out
              </button>
            </>
          ) : (
            <>
              <button className="login-btn" onClick={() => setAuthPage('login')}>
                Log In
              </button>
              <button className="signup-btn" onClick={() => setAuthPage('register')}>
                Sign Up
              </button>
            </>
          )}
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
              <button className="primary-btn" onClick={() => setShowItemReport(true)}>
                Report Lost Item
              </button>
              <button className="secondary-btn" onClick={() => setShowFoundItems(true)}>
                Explore Found Items
              </button>
            </div>
          </div>

          <div className="hero-card" id="how-it-works">
            <div className="hero-card-header">
              <div>
                <span className="hero-eyebrow">LOSTLINK COMMUNITY</span>
                <h3>Find what matters.</h3>
                <p>Bringing lost belongings home.</p>
              </div>
              <div className="hero-search-icon">⌕</div>
            </div>

            <div className="hero-stats">
              <div><strong>01</strong><span>Lost</span></div>
              <div><strong>01</strong><span>Found</span></div>
              <div><strong>02</strong><span>Examples</span></div>
            </div>

            <div className="activity-heading">
              <h4>Recently reported</h4>
              <span>Example activity</span>
            </div>

            <div className="activity-item">
              <div className="activity-icon backpack">🎒</div>
              <div className="activity-info">
                <strong>Lost backpack</strong>
                <span>Recently reported</span>
              </div>
              <span className="activity-status searching">Searching</span>
            </div>

            <div className="activity-item">
              <div className="activity-icon keys">🔑</div>
              <div className="activity-info">
                <strong>Set of keys</strong>
                <span>Recently reported</span>
              </div>
              <span className="activity-status found">Found</span>
            </div>

            <div className="hero-card-footer">
              <span>💙</span>
              Together, we make campus better.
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
              <button className="feature-btn" onClick={() => setShowItemReport(true)}>
                Report an Item →
              </button>
            </article>

            <article className="feature-card">
              <span>🔎</span>
              <h3>Browse Found Items</h3>
              <p>Explore items reported by other students.</p>
              <button className="feature-btn" onClick={() => setShowFoundItems(true)}>
                Explore Items →
              </button>
            </article>

            <article className="feature-card">
              <span>💬</span>
              <h3>Connect & Recover</h3>
              <p>Communicate with other students to return belongings.</p>
              <button className="feature-btn" onClick={openMessages}>
                Open Messages →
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
