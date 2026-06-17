import React from "react";

interface LogoProps {
  className?: string;
  size?: number;
  glow?: boolean;
}

export default function Logo({ className = "", size = 48, glow = true }: LogoProps) {
  return (
    <div 
      className={`relative flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      id="modeva-logo-wrapper"
    >
      {glow && (
        <div 
          className="absolute inset-0 rounded-full bg-accent/15 filter blur-md animate-pulse pointer-events-none" 
          id="modeva-logo-glow"
        />
      )}
      <svg 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg" 
        className="w-full h-full relative z-10"
        id="modeva-logo-svg"
      >
        {/* Stylized 'M' using flowing fabric curves */}
        <path 
          d="M18 78 C25 58, 32 30, 50 52 C68 30, 75 58, 82 78" 
          stroke="currentColor" 
          strokeWidth="3.5" 
          strokeLinecap="round" 
          strokeLinejoin="round"
          className="text-primary"
        />
        <path 
          d="M18 78 C25 58, 32 30, 50 52 C68 30, 75 58, 82 78" 
          stroke="url(#fabric-glow-gradient)" 
          strokeWidth="1.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          className="opacity-90"
        />

        {/* Digital node / Thread line inside */}
        <path 
          d="M50 18 L50 82" 
          stroke="var(--color-highlight)" 
          strokeWidth="1.5" 
          strokeDasharray="4 4" 
          strokeLinecap="round"
          id="needle-thread-line"
        />

        {/* Delicate golden pins/nodes */}
        <circle cx="50" cy="52" r="3" fill="var(--color-accent)" />
        <circle cx="32" cy="30" r="2.5" fill="var(--color-highlight)" />
        <circle cx="68" cy="30" r="2.5" fill="var(--color-highlight)" />

        <defs>
          <linearGradient id="fabric-glow-gradient" x1="0" y1="0" x2="100" y2="100">
            <stop offset="0%" stopColor="#7C5CFF" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#FAF8F5" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
