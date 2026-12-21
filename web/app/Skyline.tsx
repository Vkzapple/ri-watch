// A two-ink cityscape. Repeated windows and hatching are SVG patterns.
export default function Skyline() {
  return (
    <svg
      className="sky"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 540 490"
      role="img"
      aria-label="Ilustrasi Monas dan gedung Jakarta di depan matahari merah"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          id="hatch"
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(29)"
        >
          <path d="M0 0V4" stroke="#16222a" strokeWidth="2.3" />
        </pattern>
        <pattern id="dots" width="4" height="4" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".85" fill="#f4ecd9" />
        </pattern>
        <pattern id="glass" width="8" height="9" patternUnits="userSpaceOnUse">
          <rect width="8" height="9" fill="#172128" />
          <path d="M1 1H7V6H1Z" fill="#d6d3c4" />
        </pattern>
        <pattern id="floors" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#182027" />
          <path d="M0 1H6" stroke="#ece8da" strokeWidth="2" />
        </pattern>
        <filter id="grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".65"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <rect width="540" height="490" fill="#eae6da" />
      <circle cx="287" cy="218" r="183" fill="#df3425" />
      <circle cx="287" cy="218" r="183" fill="url(#dots)" opacity=".36" />
      <g stroke="#f8f4ec" opacity=".7">
        {[124, 129, 137, 188, 201, 213, 251, 258, 274].map((y, i) => (
          <path
            key={y}
            d={
              i % 2
                ? "M0 " + y + "h" + (150 + i * 12)
                : "M540 " + y + "h-" + (120 + i * 14)
            }
          />
        ))}
      </g>
      <g fill="#1a252d">
        {[0, 1, 2].map((layer) => (
          <g key={layer} opacity={[0.36, 0.67, 1][layer]}>
            {Array.from({ length: 17 }, (_, i) => {
              const x = i * 36 - 25 + layer * 9,
                y =
                  190 +
                  layer * 80 +
                  Math.round(52 * Math.sin(i * 23 + layer * 18)) +
                  ((i + 2) % 5) * 17,
                w = 21 + ((i * 13) % 29);
              return (
                <g key={i} transform={"translate(" + x + " " + y + ")"}>
                  <path d={"M0 0l" + w + " -9v320H0z"} />
                  <rect
                    x="2"
                    y="1"
                    width={w * 0.63}
                    height="310"
                    fill={i % 2 ? "url(#glass)" : "url(#floors)"}
                  />
                  <path d={"M5 -4v-9h10v7M9 -9v-17"} stroke="#182027" />
                </g>
              );
            })}
          </g>
        ))}
      </g>
      <g fill="#f6f0dc" stroke="#121a21" strokeWidth="2">
        <path d="M190 430L247 344 259 123H281L295 344 356 430Z" />
        <path d="M272 122H282L296 349 349 429H272Z" fill="#172129" />
        <path d="M263 129L254 359H272V129Z" fill="url(#hatch)" />
        <path d="M237 105H303L299 115 280 126H259L241 115Z" />
        <path d="M237 105H303V110H237ZM246 97H294V104H246Z" fill="#172129" />
        <path
          d="M254 96Q246 87 256 70L259 82Q262 62 273 49Q267 64 282 76L284 67Q298 92 283 96Z"
          fill="#1b2328"
        />
        <path d="M195 345H346L331 371H209Z" />
        <path d="M196 349H344L332 372H209Z" fill="url(#floors)" />
        <path d="M162 424H377V460H162Z" fill="url(#glass)" />
      </g>
      <path d="M0 452Q80 407 156 445T300 442T540 427V490H0Z" fill="#141f26" />
      <path
        d="M0 453L76 422 112 433 173 399 216 416 294 366 340 374 389 309 446 333 540 241"
        fill="none"
        stroke="#fff8e8"
        strokeWidth="7"
      />
      <path
        d="M0 453L76 422 112 433 173 399 216 416 294 366 340 374 389 309 446 333 540 241"
        fill="none"
        stroke="#d83020"
        strokeWidth="3"
      />
      <rect
        width="540"
        height="490"
        filter="url(#grain)"
        opacity=".24"
        style={{ mixBlendMode: "multiply" }}
      />
    </svg>
  );
}
