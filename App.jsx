import { useState, useEffect } from 'react'
import Landing from './Landing'
import Upload from './Upload'
import About from './About'

export default function App() {
  const [user, setUser] = useState(() => localStorage.getItem('looped_user'))
  const [showUpload, setShowUpload] = useState(() => !!localStorage.getItem('looped_user'))
  const [showAbout, setShowAbout] = useState(false)
  const [loading, setLoading] = useState(!!user)

  useEffect(() => {
    const verifyUser = async () => {
      if (!user) return;
      try {
        const res = await fetch('/api/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier: user })
        });
        if (!res.ok) {
          localStorage.removeItem('looped_user');
          setUser(null);
          setShowUpload(false);
        }
      } catch (err) {
        console.error('Auth check failed:', err);
      } finally {
        setLoading(false);
      }
    };
    verifyUser();
  }, [user]);

  const handleAccess = async (identifier) => {
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier })
      });
      if (res.ok) {
        localStorage.setItem('looped_user', identifier)
        setUser(identifier)
        setShowUpload(true)
      } else {
        console.error('Registration failed');
      }
    } catch (err) {
      console.error('Registration error:', err);
    }
  }

  if (showAbout) {
    return <About onBack={() => setShowAbout(false)} />
  }

  if (loading) return <div style={ { color: '#fff', textAlign: 'center', marginTop: '50px' } }>Verifying session...</div>

  if (!user) {
    return (
      <Landing 
        onStart={() => {}} 
        requireEmail={true} 
        onEmailSubmit={handleAccess} 
        onAboutClick={() => setShowAbout(true)}
      />
    )
  }

  return showUpload ? <Upload /> : <Landing onStart={() => setShowUpload(true)} onAboutClick={() => setShowAbout(true)} />
}
