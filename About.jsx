import React from 'react'

export default function About({ onBack }) {
  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.logo}>Looped</h1>
        <button onClick={onBack} style={styles.backButton}>← Back</button>
      </header>
      
      <main style={styles.main}>
        <section style={styles.section}>
          <h1 style={styles.headline}>About Looped</h1>
          <p style={styles.subheadline}>
            Looped is a simple, effective tool designed for social media creators to extract high-potential clips from longer video content.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>What Looped does</h2>
          <ul style={styles.list}>
            <li>Processes long-form videos (up to 30 minutes).</li>
            <li>Identifies potential viral segments using duration analysis.</li>
            <li>Generates AI-powered caption and hashtag variants for TikTok, Instagram, and YouTube.</li>
            <li>Allows you to cut and download specific clips instantly.</li>
          </ul>
        </section>

        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>What Looped does NOT do</h2>
          <ul style={styles.list}>
            <li>Does not store your videos permanently (they are processed and can be cleared).</li>
            <li>Does not post to social media for you.</li>
            <li>Does not add watermarks to your content.</li>
            <li>Does not track your personal social media metrics.</li>
          </ul>
        </section>

        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>Built in public</h2>
          <p style={styles.text}>
            Looped is built with transparency and creator feedback in mind. We believe in building tools that solve real problems for real people.
          </p>
          <p style={styles.twitter}>Follow the journey on Twitter/X: @LoopedApp</p>
        </section>
      </main>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    padding: '20px',
    background: '#000',
    color: '#fff',
    fontFamily: 'Inter, system-ui, Avenir, Helvetica, Arial, sans-serif'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '40px',
    maxWidth: '800px',
    width: '100%',
    margin: '0 auto 40px'
  },
  logo: {
    fontSize: '24px',
    fontWeight: '800',
    color: '#0f0',
    margin: 0,
    textTransform: 'uppercase'
  },
  backButton: {
    background: 'none',
    border: 'none',
    color: '#999',
    cursor: 'pointer',
    fontSize: '16px'
  },
  main: {
    maxWidth: '800px',
    width: '100%',
    margin: '0 auto'
  },
  section: {
    marginBottom: '40px'
  },
  headline: {
    fontSize: '32px',
    fontWeight: '700',
    marginBottom: '20px',
    color: '#fff'
  },
  subheadline: {
    fontSize: '18px',
    color: '#999',
    lineHeight: '1.6'
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#0f0',
    marginBottom: '15px'
  },
  list: {
    paddingLeft: '20px',
    color: '#eee',
    lineHeight: '1.8'
  },
  text: {
    color: '#eee',
    lineHeight: '1.6',
    marginBottom: '10px'
  },
  twitter: {
    marginTop: '20px',
    color: '#0f0',
    fontWeight: '600'
  }
}
