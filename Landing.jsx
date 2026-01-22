import { useState } from 'react'

export default function Landing({ onStart, requireEmail, onEmailSubmit, onAboutClick }) {
  const [email, setEmail] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (email.trim() && email.includes('@')) {
      onEmailSubmit(email)
    }
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.logo}>Looped</h1>
        <button onClick={onAboutClick} style={styles.aboutLink}>About</button>
      </header>
      <main style={styles.main}>
        <h1 style={styles.headline}>Turn long videos into looped, captioned TikToks automatically</h1>
        <p style={styles.subheadline}>Create viral-ready clips in seconds. For TikTok creators who want more reach.</p>
        
        {requireEmail ? (
          <form onSubmit={handleSubmit} style={styles.form}>
            <input
              type="text"
              placeholder="Username or Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={styles.input}
            />
            <button type="submit" style={styles.cta}>
              Enter App
            </button>
            <p style={styles.mvpNote}>Looped is an MVP. Features are limited.</p>
          </form>
        ) : (
          <div style={styles.form}>
            <button style={styles.cta} onClick={onStart}>
              Create Loop
            </button>
            <p style={styles.mvpNote}>Looped is an MVP. Features are limited.</p>
          </div>
        )}
      </main>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '20px',
    background: '#000',
    color: '#fff',
    fontFamily: 'Inter, system-ui, Avenir, Helvetica, Arial, sans-serif'
  },
  header: {
    position: 'absolute',
    top: '40px',
    width: '100%',
    display: 'flex',
    justifyContent: 'space-between',
    padding: '0 40px',
    boxSizing: 'border-box',
    alignItems: 'center'
  },
  logo: {
    fontSize: '24px',
    fontWeight: '800',
    color: '#0f0',
    margin: 0,
    letterSpacing: '1px',
    textTransform: 'uppercase'
  },
  aboutLink: {
    background: 'none',
    border: 'none',
    color: '#999',
    cursor: 'pointer',
    fontSize: '16px'
  },
  mvpNote: {
    fontSize: '12px',
    color: '#666',
    marginTop: '16px',
    textAlign: 'center'
  },
  main: {
    maxWidth: '600px',
    textAlign: 'center'
  },
  headline: {
    fontSize: 'clamp(24px, 6vw, 48px)',
    fontWeight: '700',
    lineHeight: '1.2',
    marginBottom: '20px',
    margin: '0 0 20px 0'
  },
  subheadline: {
    fontSize: 'clamp(14px, 4vw, 18px)',
    color: '#999',
    lineHeight: '1.5',
    marginBottom: '40px',
    margin: '0 0 40px 0'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    alignItems: 'center',
    width: '100%'
  },
  input: {
    width: '100%',
    maxWidth: '300px',
    padding: '14px 20px',
    borderRadius: '8px',
    border: '1px solid #333',
    background: '#111',
    color: '#fff',
    fontSize: '16px',
    outline: 'none',
    boxSizing: 'border-box'
  },
  cta: {
    padding: '14px 32px',
    fontSize: '16px',
    fontWeight: '600',
    backgroundColor: '#0f0',
    color: '#000',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    width: '100%',
    maxWidth: '300px'
  }
}
