export default function ArchitectureIllustration() {
  return (
    <svg
      className="hero-art"
      viewBox="0 0 520 296"
      width="520"
      height="296"
      role="img"
      aria-labelledby="architecture-title"
      aria-describedby="architecture-description"
      focusable="false"
    >
      <title id="architecture-title">Event-driven service architecture</title>
      <desc id="architecture-description">
        An API gateway routes requests to three connected services. The services access a database
        and publish messages to an event stream.
      </desc>
      <defs>
        <pattern id="architecture-dots" width="18" height="20" patternUnits="userSpaceOnUse">
          <path
            d="M2 2h.1m8.9 10h.1"
            stroke="var(--muted)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </pattern>
        <g id="architecture-service" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path className="arch-front" d="m-32 0 32 18v17l-32-18Z" />
          <path className="arch-side" d="m0 18 32-18v17L0 35Z" />
          <path className="arch-top" d="m-32 0 32-18L32 0 0 18Z" />
          <path d="m-11-1 9-5 12 7-9 5Z" fill="none" />
          <path d="m-22 10 9 5m-9-1 5 3" fill="none" strokeLinecap="round" />
          <circle cx="21" cy="12" r="1.6" fill="currentColor" stroke="none" />
        </g>
        <g id="architecture-message" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
          <path className="arch-top" d="m-10 0 10-5.5L10 0 0 5.5Z" />
          <path className="arch-side" d="m-10 0 10 5.5L10 0v4L0 9.5-10 4Z" />
        </g>
      </defs>

      <ellipse cx="260" cy="150" rx="247" ry="128" fill="url(#architecture-dots)" opacity=".23" />
      <g fill="none" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
        <g stroke="currentColor">
          <path d="m66 155 37 21 44-25-18-11 82-47" />
          <path d="m147 151 47 27 70-40" />
          <path d="m103 176 0 19 71 41" />
        </g>
        <g stroke="var(--arch-cyan)">
          <path d="m211 92 51-29 64 37 29-17 54 31" />
          <path d="m264 150 41 24 112-64" />
          <path d="m264 150-27 16 121 70m-184-1 58 33 80-46 42 24" strokeDasharray="4 5" />
        </g>
      </g>
      <g fill="var(--paper)" stroke="currentColor" strokeWidth="1.6">
        <circle cx="103" cy="176" r="3" />
        <circle cx="147" cy="151" r="3" />
      </g>
      <g fill="none" stroke="var(--arch-cyan)" strokeDasharray="1 110" strokeLinecap="round" strokeWidth="5">
        <path className="arch-packet" pathLength="100" d="m305 174 112-64" />
        <path className="arch-packet arch-event" pathLength="100" d="m232 268 80-46" />
      </g>

      <g
        transform="translate(66 146)"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      >
        <path className="arch-front" d="m-32 0 32 18v10l-32-18Z" />
        <path className="arch-side" d="m0 18 32-18v10L0 28Z" />
        <path className="arch-top" d="m-32 0 32-18L32 0 0 18Z" />
        <path d="m-8-3-6 3 6 3m16-6 6 3-6 3M4-6-4 6" fill="none" strokeLinecap="round" />
      </g>

      <use href="#architecture-service" x="211" y="66" />
      <g transform="translate(264 133)">
        <path
          d="m-42 13 42-24 42 24-42 24Z"
          className="arch-top"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <use href="#architecture-service" y="-9" />
      </g>
      <use href="#architecture-service" x="174" y="212" className="arch-worker" />

      <g
        className="arch-storage"
        transform="translate(421 81)"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <path className="arch-front" d="M-31-12v38a31 12 0 0 0 62 0v-38Z" />
        <ellipse className="arch-top" cy="-12" rx="31" ry="12" />
        <path d="M-31 0a31 12 0 0 0 62 0M-31 13a31 12 0 0 0 62 0" fill="none" />
        <path d="m-20 8 5 1.6m-5 11 5 1.6" strokeLinecap="round" />
      </g>
      <g
        className="arch-storage"
        transform="translate(379 224)"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      >
        <path className="arch-front" d="m-56 5 37 21v10l-37-21Z" />
        <path className="arch-side" d="m-19 26 73-42v10l-73 42Z" />
        <path className="arch-top" d="m-56 5 73-42 37 21-73 42Z" />
        <use href="#architecture-message" x="-25" y="4" />
        <use href="#architecture-message" x="-2" y="-9" />
        <use href="#architecture-message" x="21" y="-22" />
      </g>

      <g className="arch-labels" textAnchor="middle" aria-hidden="true">
        <text x="58" y="205">
          API gateway
        </text>
        <text x="210" y="34">
          Services
        </text>
        <text x="421" y="42">
          Database
        </text>
        <text x="385" y="280">
          Event stream
        </text>
      </g>
    </svg>
  );
}
