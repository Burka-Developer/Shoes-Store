"use client"

import * as React from "react"

type GoogleButtonProps = {
  label?: string
  onClick?: () => void | Promise<void>
  disabled?: boolean
  className?: string
}

// Google "G" logo (brand-compliant SVG)
function GoogleLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M17.64 9.2045c0-.638-.0573-1.2518-.1636-1.8409H9v3.4818h4.8436a4.1409 4.1409 0 0 1-1.7973 2.7164v2.2564h2.9073c1.6991-1.5655 2.6863-3.8709 2.6863-6.6137z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.4691-.8046 5.9582-2.1818l-2.9073-2.2564c-.8046.54-1.8355.8582-3.0509.8582-2.3464 0-4.3336-1.5845-5.0391-3.715h-3.02v2.3327C2.5218 15.9836 5.5382 18 9 18z" fill="#34A853"/>
      <path d="M3.9609 10.7045A5.9991 5.9991 0 0 1 3.64 9c0-.5927.1019-1.1673.2818-1.7045v-2.3328h-3.02A8.9991 8.9991 0 0 0 0 9c0 1.4591.3482 2.8364.9018 4.0373l3.0591-2.3328z" fill="#FBBC05"/>
      <path d="M9 3.5455c1.3209 0 2.5118.4545 3.4464 1.3455l2.5845-2.5846C13.4655.8364 11.4264 0 9 0 5.5382 0 2.5218 2.0164 0.9018 4.9627L3.9609 7.2955C4.6664 5.1655 6.6536 3.5455 9 3.5455z" fill="#EA4335"/>
    </svg>
  )
}

export function GoogleButton({ label = "Continue with Google", onClick, disabled, className = "" }: GoogleButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={[
        // Base Google style: white background, subtle border, rounded, correct text color
        "w-full inline-flex items-center justify-center gap-3",
        "bg-white text-[#3c4043]",
        "border border-[#dadce0] hover:shadow-sm",
        "rounded-lg px-4 py-2.5",
        "transition-colors disabled:opacity-60 disabled:cursor-not-allowed",
        "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#4285F4]",
        className,
      ].join(" ")}
      aria-label={label}
    >
      <GoogleLogo />
      <span className="text-sm font-medium">{label}</span>
    </button>
  )
}

export default GoogleButton
