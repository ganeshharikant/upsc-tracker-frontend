interface NavbarProps {
  apiHealthy: boolean | null
}

export function Navbar({ apiHealthy }: NavbarProps) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-left">
          <img
            src="/images/timer.png"
            alt=""
            className="brand-icon"
            width={28}
            height={28}
          />
          <h1 className="brand-logo">
            UPSC<span className="brand-dot">.</span>200
          </h1>
        </div>

        <span className={`status-pill ${apiHealthy ? 'online' : ''}`}>
          <span className="status-dot" aria-hidden="true" />
          API: {apiHealthy === null ? 'checking' : apiHealthy ? 'online' : 'offline'}
        </span>
      </div>
    </header>
  )
}
