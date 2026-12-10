// The Liberty & Lotus emblem: the star of liberty rising over an Egyptian lotus on the Nile.
// The same drawing is used for the favicon (public/favicon.svg).
function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#14213d" stroke="#d4a73a" strokeWidth="3" />
      <polygon
        fill="#d4a73a"
        points="32,7 33.18,10.38 36.76,10.45 33.9,12.62 34.94,16.05 32,14 29.06,16.05 30.1,12.62 27.24,10.45 30.82,10.38"
      />
      <path d="M32 48 C22 45 16 37 15 29 C24 31 30 39 32 48Z" fill="#d4a73a" />
      <path d="M32 48 C42 45 48 37 49 29 C40 31 34 39 32 48Z" fill="#d4a73a" />
      <path d="M32 48 C26 39 26 28 32 19 C38 28 38 39 32 48Z" fill="#c8577a" />
      <path d="M17 53 q3.75 -3 7.5 0 t7.5 0 t7.5 0 t7.5 0" fill="none" stroke="#2a7f8f" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export default Logo;
