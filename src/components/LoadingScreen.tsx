interface LoadingScreenProps {
  progress: number
  loaded: boolean
}

export default function LoadingScreen({ progress, loaded }: LoadingScreenProps) {
  return (
    <div className={`loading-screen ${loaded ? 'loaded' : ''}`}>
      <div className="loading-logo">MOAZZAM</div>

      <div className="loading-bar-container">
        <div
          className="loading-bar"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>

      <div className="loading-text">
        {progress < 100 ? 'INITIALIZING SYSTEM...' : 'READY'}
      </div>
    </div>
  )
}
