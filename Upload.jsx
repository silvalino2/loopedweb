import { useState } from 'react'
import axios from 'axios'

export default function Upload() {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [clips, setClips] = useState(null)
  const [error, setError] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [captions, setCaptions] = useState(null)
  const [generatingCaptions, setGeneratingCaptions] = useState(false)
  const [videoId, setVideoId] = useState(null)

  const handleGenerateCaptions = async () => {
    if (!videoId) return
    setGeneratingCaptions(true)
    try {
      const response = await axios.post('/api/generate-captions', { videoId })
      setCaptions(response.data.captions)
    } catch (err) {
      console.error('Failed to generate captions:', err)
      setError('Failed to generate captions. Please try again.')
    }
    setGeneratingCaptions(false)
  }

  const handleUpload = async (e) => {
    const selectedFile = e.target.files[0]
    if (!selectedFile) return

    if (selectedFile.type !== 'video/mp4') {
      setError('Only MP4 files are allowed')
      return
    }

    setFile(selectedFile)
    setUploading(true)
    setProgress(0)
    setError(null)
    setClips(null)
    setPreviewUrl(null)

    const formData = new FormData()
    formData.append('video', selectedFile)
    const identifier = localStorage.getItem('looped_user')
    if (identifier) {
      formData.append('identifier', identifier)
    }

    try {
      console.log('Starting upload request...', {
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        fileType: selectedFile.type
      });
      
      const response = await axios.post('/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total)
            setProgress(percentCompleted)
            console.log(`Upload progress: ${percentCompleted}% (${progressEvent.loaded}/${progressEvent.total})`);
          }
        },
        timeout: 0,
        maxContentLength: Infinity,
        maxBodyLength: Infinity
      })
      console.log('Upload response received:', response.data);
      if (response.data.status === 'success') {
        setClips(response.data)
        setVideoId(response.data.metadata.filename)
        const fullUrl = `${window.location.origin}/uploads/${response.data.metadata.filename}?t=${Date.now()}`
        setPreviewUrl(fullUrl)
      } else {
        throw new Error('Upload was successful but processing failed.')
      }
    } catch (error) {
      console.error('Upload failed:', error)
      const message = error.response?.data?.error || "Upload failed. Please try again."
      setError(message)
    }

    setUploading(false)
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>Looped</h1>
      </header>

      <main style={styles.main}>
        {!previewUrl ? (
          <div 
            style={{
              ...styles.uploadBox,
              borderColor: uploading ? '#0f0' : '#666'
            }} 
            onClick={(e) => !uploading && e.currentTarget.querySelector('input').click()}
          >
            <input
              type="file"
              accept="video/mp4"
              onChange={handleUpload}
              disabled={uploading}
              style={styles.fileInput}
            />
            {uploading ? (
              <div style={styles.progressContainer}>
                <div style={{...styles.progressBar, width: `${progress}%`}} />
                <p style={styles.progressText}>{progress}% Uploaded</p>
              </div>
            ) : (
              <>
                <p>Click to upload video</p>
                <p style={{fontSize: '12px', color: '#666', marginTop: '8px'}}>MP4 up to 30 minutes (100MB)</p>
              </>
            )}
            {file && !uploading && <p style={styles.fileName}>{file.name}</p>}
          </div>
        ) : (
          <div style={styles.previewContainer}>
            {!captions && (
              <>
                <div style={styles.videoWrapper}>
                  <video 
                    key={previewUrl}
                    controls 
                    style={styles.videoPreview}
                    playsInline
                    preload="auto"
                  >
                    <source src={previewUrl} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                  
                  {generatingCaptions && (
                    <div style={styles.loadingOverlay}>
                      <div style={styles.spinner}></div>
                      <p>Generating Captions...</p>
                    </div>
                  )}
                </div>
                
                {!generatingCaptions && (
                  <button 
                    style={styles.actionButton} 
                    onClick={handleGenerateCaptions}
                  >
                    Generate Captions
                  </button>
                )}
              </>
            )}

            {captions && (
              <div style={styles.resultsPage}>
                <div style={styles.successHeader}>
                  <h2 style={{color: '#0f0', margin: 0}}>✓ Your content is ready</h2>
                  <p style={{color: '#999', fontSize: '14px'}}>Original video processed and optimized</p>
                </div>

                <div style={styles.videoWrapper}>
                  <video 
                    key={previewUrl}
                    controls 
                    style={styles.videoPreview}
                    playsInline
                    preload="auto"
                  >
                    <source src={previewUrl} type="video/mp4" />
                  </video>
                  <div style={styles.captionOverlay}>
                    {captions.variantA?.tiktok?.caption || captions.tiktok?.caption || 'Generating...'}
                  </div>
                </div>

                <div style={styles.downloadSection}>
                  <a 
                    href={previewUrl} 
                    download={`looped-${videoId}`}
                    style={styles.downloadButton}
                  >
                    Download Original Video
                  </a>
                </div>

                <div style={styles.variantsContainer}>
                  {['variantA', 'variantB', 'variantC'].map((vKey, idx) => (
                    <div key={vKey} style={styles.variantCard}>
                      <h3 style={{color: '#0f0', marginBottom: '15px'}}>Variant {String.fromCharCode(65 + idx)}</h3>
                      {['tiktok', 'instagram', 'youtube'].map((platform) => (
                        <div key={platform} style={styles.platformSection}>
                          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px'}}>
                            <h4 style={{margin: 0, textTransform: 'capitalize', color: '#999'}}>{platform}</h4>
                            <button 
                              style={styles.copyButton}
                              onClick={() => {
                                const text = `${captions[vKey][platform].caption}\n\n${captions[vKey][platform].hashtags}`;
                                navigator.clipboard.writeText(text);
                                alert('Copied to clipboard!');
                              }}
                            >
                              Copy text
                            </button>
                          </div>
                          <div style={styles.captionRow}>
                            <strong style={styles.label}>Caption:</strong>
                            <p style={styles.textBlock}>{captions[vKey]?.[platform]?.caption || 'N/A'}</p>
                          </div>
                          <div style={styles.captionRow}>
                            <strong style={styles.label}>Hashtags:</strong>
                            <p style={{...styles.textBlock, color: '#0f0'}}>{captions[vKey]?.[platform]?.hashtags || 'N/A'}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                <button style={styles.resetButton} onClick={() => {
                  setPreviewUrl(null)
                  setFile(null)
                  setClips(null)
                  setCaptions(null)
                  setVideoId(null)
                  setError(null)
                }}>Upload Another</button>
              </div>
            )}
          </div>
        )}

        {error && (
          <div style={styles.errorBox}>
            <p>{error}</p>
            {!uploading && !generatingCaptions && (
              <button 
                style={{...styles.resetButton, marginTop: '10px', padding: '8px 16px'}} 
                onClick={() => setError(null)}
              >
                Clear Error
              </button>
            )}
          </div>
        )}

        {clips && clips.status === 'success' && clips.clips && (
          <div style={styles.results}>
            <h2 style={{color: '#0f0', marginBottom: '10px'}}>✓ Processing Complete</h2>
            <p>Duration: {Math.round(clips.metadata.duration)}s</p>
            <div style={styles.clipsGrid}>
              {clips.clips.map((clip, index) => (
                <div key={index} style={styles.clipItem}>
                  <p style={{fontSize: '14px', fontWeight: 'bold'}}>Clip {index + 1}</p>
                  <p style={{fontSize: '12px', color: '#999'}}>Starts at: {Math.round(clip.start)}s</p>
                  <button 
                    style={{
                      ...styles.copyButton, 
                      marginTop: '8px', 
                      width: '100%',
                      backgroundColor: '#0f0',
                      color: '#000'
                    }}
                    onClick={async (e) => {
                      const btn = e.currentTarget;
                      const originalText = btn.innerText;
                      btn.innerText = 'Cutting...';
                      btn.disabled = true;
                      try {
                        const res = await axios.post('/api/create-clip', {
                          videoId,
                          start: clip.start,
                          end: clip.end
                        });
                        const link = document.createElement('a');
                        link.href = res.data.clipUrl;
                        link.download = `clip-${index + 1}.mp4`;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      } catch (err) {
                        alert('Failed to cut clip');
                      } finally {
                        btn.innerText = originalText;
                        btn.disabled = false;
                      }
                    }}
                  >
                    Cut & Download
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer style={styles.footer}>
        <p>Production-ready MVP • TikTok optimized</p>
        <p style={{fontSize: '10px', marginTop: '4px'}}>Looped is an MVP. Features are limited.</p>
      </footer>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    padding: '16px',
    maxWidth: '800px',
    margin: '0 auto',
    fontFamily: 'Inter, system-ui, Avenir, Helvetica, Arial, sans-serif',
    background: '#000',
    color: '#fff',
    boxSizing: 'border-box',
    overflowX: 'hidden'
  },
  header: {
    textAlign: 'center',
    padding: '20px 0 30px',
    color: '#0f0',
    letterSpacing: '1px',
    textTransform: 'uppercase'
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '20px',
    width: '100%'
  },
  uploadBox: {
    border: '2px dashed #666',
    borderRadius: '16px',
    padding: '40px 20px',
    textAlign: 'center',
    cursor: 'pointer',
    width: '100%',
    boxSizing: 'border-box',
    position: 'relative',
    overflow: 'hidden',
    minHeight: '200px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center'
  },
  fileInput: {
    display: 'none'
  },
  progressContainer: {
    width: '100%',
    height: '48px',
    background: '#222',
    borderRadius: '24px',
    overflow: 'hidden',
    position: 'relative',
    marginTop: '10px'
  },
  progressBar: {
    height: '100%',
    background: '#0f0',
    transition: 'width 0.3s ease'
  },
  progressText: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#fff',
    mixBlendMode: 'difference'
  },
  fileName: {
    marginTop: '12px',
    fontSize: '12px',
    color: '#0f0'
  },
  results: {
    padding: '20px',
    background: '#111',
    borderRadius: '8px',
    width: '100%',
    textAlign: 'center',
    border: '1px solid #333'
  },
  clipsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
    gap: '10px',
    marginTop: '15px'
  },
  clipItem: {
    padding: '10px',
    background: '#222',
    borderRadius: '4px',
    border: '1px solid #444',
    textAlign: 'left'
  },
  errorBox: {
    padding: '16px',
    background: 'rgba(255, 68, 68, 0.1)',
    border: '1px solid #ff4444',
    borderRadius: '12px',
    color: '#ff4444',
    width: '100%',
    boxSizing: 'border-box',
    textAlign: 'center',
    fontSize: '14px',
    lineHeight: '1.4'
  },
  previewContainer: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
    alignItems: 'center'
  },
  videoPreview: {
    width: '100%',
    maxHeight: '400px',
    borderRadius: '8px',
    background: '#000',
    display: 'block'
  },
  videoWrapper: {
    position: 'relative',
    width: '100%',
    borderRadius: '16px',
    overflow: 'hidden',
    background: '#000'
  },
  captionOverlay: {
    position: 'absolute',
    bottom: '40px',
    left: '0',
    right: '0',
    textAlign: 'center',
    padding: '10px 20px',
    color: '#fff',
    textShadow: '0 2px 4px rgba(0,0,0,0.8), 0 0 10px rgba(0,0,0,0.5)',
    fontSize: '18px',
    fontWeight: 'bold',
    pointerEvents: 'none',
    zIndex: 10
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.7)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid rgba(15, 255, 0, 0.3)',
    borderTop: '4px solid #0f0',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '10px'
  },
  resultsPage: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    alignItems: 'center'
  },
  successHeader: {
    textAlign: 'center',
    marginBottom: '10px'
  },
  downloadSection: {
    width: '100%',
    display: 'flex',
    justifyContent: 'center'
  },
  downloadButton: {
    padding: '16px 24px',
    background: '#0f0',
    color: '#000',
    textDecoration: 'none',
    borderRadius: '12px',
    fontWeight: 'bold',
    fontSize: '16px',
    textAlign: 'center',
    width: '100%',
    maxWidth: '400px',
    marginBottom: '20px',
    touchAction: 'manipulation'
  },
  variantsContainer: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '30px'
  },
  variantCard: {
    background: '#111',
    padding: '20px 16px',
    borderRadius: '16px',
    border: '1px solid #333',
    width: '100%',
    boxSizing: 'border-box'
  },
  copyButton: {
    padding: '8px 16px',
    fontSize: '13px',
    background: '#333',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    touchAction: 'manipulation',
    minWidth: '80px',
    fontWeight: '600'
  },
  platformSection: {
    marginBottom: '20px',
    borderBottom: '1px solid #222',
    paddingBottom: '15px'
  },
  label: {
    display: 'block',
    color: '#999',
    fontSize: '12px',
    marginBottom: '5px'
  },
  textBlock: {
    background: '#1a1a1a',
    padding: '14px',
    borderRadius: '10px',
    margin: 0,
    fontSize: '15px',
    lineHeight: '1.6',
    wordBreak: 'break-word',
    color: '#eee',
    border: '1px solid #2a2a2a'
  },
  resetButton: {
    padding: '14px 28px',
    background: '#222',
    color: '#ccc',
    border: '1px solid #444',
    borderRadius: '10px',
    cursor: 'pointer',
    marginTop: '24px',
    fontSize: '14px',
    fontWeight: '500',
    touchAction: 'manipulation'
  },
  actionButton: {
    padding: '16px 24px',
    background: '#0f0',
    color: '#000',
    border: 'none',
    borderRadius: '12px',
    fontWeight: 'bold',
    fontSize: '16px',
    cursor: 'pointer',
    width: '100%',
    maxWidth: '400px',
    touchAction: 'manipulation'
  },
  captionsBox: {
    width: '100%',
    background: '#111',
    padding: '20px',
    borderRadius: '8px',
    border: '1px solid #333',
    textAlign: 'left'
  },
  captionRow: {
    marginTop: '10px',
    fontSize: '14px',
    lineHeight: '1.4'
  },
  footer: {
    textAlign: 'center',
    paddingTop: '40px',
    borderTop: '1px solid #333',
    fontSize: '12px',
    color: '#666'
  }
}
