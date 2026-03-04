import { useEffect, useRef } from 'react'

export default function Overlay() {
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
          }
        })
      },
      { threshold: 0.1 }
    )

    const elements = overlayRef.current?.querySelectorAll('.reveal')
    elements?.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [])

  return (
    <div className="overlay" ref={overlayRef}>
      {/* Minimal bottom-left badge */}
      <div className="model-badge glass reveal">
        <div className="badge-icon">🖥️</div>
        <div className="badge-info">
          <div className="badge-title">Server Room</div>
          <div className="badge-subtitle">Interactive 3D Model</div>
        </div>
      </div>

      {/* Minimal top-right controls hint */}
      <div className="controls-hint reveal">
        <span>🖱️ Drag to rotate</span>
        <span>⚡ Scroll to zoom</span>
      </div>
    </div>
  )
}
