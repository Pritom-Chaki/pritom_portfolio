const TRAIL = "M10 96C190 96 250 22 400 30S560 128 660 92 640 6 570 46 700 140 860 88 1060 20 1160 34";

/** A paper plane that crosses the contact page once, drawing its dashed trail. */
export function PlaneTrail() {
  return (
    <svg className="plane-trail" viewBox="0 0 1200 130" fill="none" aria-hidden>
      <mask id="plane-trail-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="130">
        <path className="plane-trail-reveal" d={TRAIL} pathLength={1} stroke="#fff" strokeWidth="12" />
      </mask>
      <path d={TRAIL} mask="url(#plane-trail-mask)" stroke="currentColor" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />
      <g className="plane-trail-plane" style={{ offsetPath: `path("${TRAIL}")` }}>
        <path d="M24 0-20-18-11 0-20 18z" fill="var(--hot)" />
        <path d="M24 0H-11L-20 18z" fill="#000" opacity=".18" />
      </g>
    </svg>
  );
}
