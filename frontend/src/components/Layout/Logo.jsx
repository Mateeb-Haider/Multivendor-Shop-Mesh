import React from "react";

// Vector redraw of assets/logo.png (the PNG is only ~100x60px of real content,
// so it blurs when scaled). Inline SVG stays sharp at any size and uses the
// Poppins font the site already loads.
const Logo = ({ className = "" }) => (
  <svg
    viewBox="0 0 412 236"
    className={className}
    role="img"
    aria-label="Shop Mesh"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* cart handle */}
    <path
      d="M168 70 L196 14 L238 6"
      fill="none"
      stroke="#4CB648"
      strokeWidth="13"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* basket */}
    <path d="M6 62 L186 54 L160 168 L44 172 Z" fill="#4CB648" />
    {/* frame down to the base */}
    <path
      d="M160 168 L156 196 L26 196"
      fill="none"
      stroke="#4CB648"
      strokeWidth="11"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* wheels */}
    <circle cx="36" cy="216" r="12" fill="none" stroke="#4CB648" strokeWidth="8" />
    <circle cx="158" cy="216" r="12" fill="none" stroke="#4CB648" strokeWidth="8" />
    {/* bubbles */}
    <g fill="#1F7438" stroke="#fff" strokeWidth="4">
      <circle cx="44" cy="12" r="7" />
      <circle cx="56" cy="34" r="10" />
      <circle cx="32" cy="58" r="10" />
      <circle cx="48" cy="74" r="10" />
      <circle cx="68" cy="72" r="18" />
    </g>
    {/* wordmark */}
    <g fill="#3A4A3E" fontFamily="Poppins, Roboto, Arial, sans-serif" fontWeight="800">
      <text x="196" y="112" fontSize="58" fontStyle="italic" letterSpacing="1">
        SHOP
      </text>
      <text x="196" y="186" fontSize="64" letterSpacing="4">
        MESH
      </text>
    </g>
  </svg>
);

export default Logo;
