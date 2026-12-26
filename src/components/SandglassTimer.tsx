interface SandglassTimerProps {
  /** Progress ratio from 0 (just started) to 1 (time up). */
  progress: number
  status: 'idle' | 'running' | 'paused'
}

export function SandglassTimer({ progress, status }: SandglassTimerProps) {
  const clamped = Math.max(0, Math.min(1, progress))
  const topRemaining = 1 - clamped

  // Top bulb sand height (y from 16 to 48 -> height 32)
  const topMaxH = 30
  const topH = topRemaining * topMaxH
  const topY = 48 - topH

  // Bottom bulb sand height (y from 52 to 84 -> height 32)
  const bottomMaxH = 30
  const bottomH = clamped * bottomMaxH
  const bottomY = 84 - bottomH

  return (
    <div
      className={`sandglass-wrap ${status === 'running' ? 'is-running' : ''} ${status === 'paused' ? 'is-paused' : ''}`}
      aria-hidden="true"
    >
      <svg
        width="88"
        height="100"
        viewBox="0 0 88 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <clipPath id="sg-top-bulb">
            <path d="M22 16 H66 C66 32, 50 42, 44 48 C38 42, 22 32, 22 16 Z" />
          </clipPath>
          <clipPath id="sg-bottom-bulb">
            <path d="M44 52 C50 58, 66 68, 66 84 H22 C22 68, 38 58, 44 52 Z" />
          </clipPath>
        </defs>

        {/* Top & bottom caps */}
        <rect x="16" y="10" width="56" height="6" rx="3" fill="#0F172A" />
        <rect x="16" y="84" width="56" height="6" rx="3" fill="#0F172A" />

        {/* Glass interior fill */}
        <path
          d="M22 16 H66 C66 32, 50 42, 44 48 C38 42, 22 32, 22 16 Z"
          fill="#FFFFFF"
        />
        <path
          d="M44 52 C50 58, 66 68, 66 84 H22 C22 68, 38 58, 44 52 Z"
          fill="#FFFFFF"
        />

        {/* Top sand */}
        <g clipPath="url(#sg-top-bulb)">
          <rect
            x="20"
            y={topY}
            width="48"
            height={topH + 2}
            fill="#B4F02E"
            style={{ transition: 'y 0.4s linear, height 0.4s linear' }}
          />
        </g>

        {/* Falling sand stream when running */}
        {status === 'running' && clamped < 1 && (
          <line
            x1="44"
            y1="48"
            x2="44"
            y2="84"
            stroke="#84CC16"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            className="sand-stream"
          />
        )}

        {/* Bottom sand */}
        <g clipPath="url(#sg-bottom-bulb)">
          <rect
            x="20"
            y={bottomY}
            width="48"
            height={bottomH + 2}
            fill="#84CC16"
            style={{ transition: 'y 0.4s linear, height 0.4s linear' }}
          />
        </g>

        {/* Glass outline */}
        <path
          d="M22 16 H66 C66 32, 50 42, 44 48 C50 54, 66 64, 66 84 H22 C22 64, 38 54, 44 48 C38 42, 22 32, 22 16 Z"
          stroke="#0F172A"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}
