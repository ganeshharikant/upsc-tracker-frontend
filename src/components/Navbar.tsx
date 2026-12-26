interface NavbarProps {
  apiHealthy: boolean | null
}

export function Navbar({ apiHealthy }: NavbarProps) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <h1 className="brand-logo">
          UPSC<span className="brand-dot">.</span>200
        </h1>
        <span className={`status-pill ${apiHealthy ? 'online' : ''}`}>
          <span className="status-dot" aria-hidden="true" />
          API: {apiHealthy === null ? 'checking' : apiHealthy ? 'online' : 'offline'}
        </span>
      </div>
    </header>
  )
}
