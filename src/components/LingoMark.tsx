/** The app icon (`app-icon.svg`), drawn to the edge of its tile. */
export default function LingoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="8 8 240 240"
      className={className}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="8" y="8" width="240" height="240" rx="56" fill="#1B1D26" />
      <rect x="11" y="11" width="234" height="234" rx="53" stroke="#353948" strokeWidth="6" />
      <path
        stroke="#7880A3"
        strokeWidth="18"
        d="M58 158V84A24 24 0 0 1 82 60H142A24 24 0 0 1 166 84V90M58 158L76 142"
      />
      <path
        stroke="#DFE1EA"
        strokeWidth="18"
        d="M198 206V136A20 20 0 0 0 178 116H118A20 20 0 0 0 98 136V166A20 20 0 0 0 118 186H172Z"
      />
    </svg>
  );
}
