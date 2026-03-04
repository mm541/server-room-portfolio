import Scene from './components/Scene'
import Overlay from './components/Overlay'

function App() {
  return (
    <>
      {/* Loading screen — pure CSS, auto-fades after 2s */}
      <div className="loading-screen">
        <div className="loading-logo">MOAZZAM</div>
        <div className="loading-bar-container">
          <div className="loading-bar" />
        </div>
        <div className="loading-text">INITIALIZING SYSTEM...</div>
      </div>

      <Scene />
      <Overlay />
    </>
  )
}

export default App
