'use client'

interface PulsatingButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export default function PulsatingButton({
  children,
  onClick,
  className = '',
}: PulsatingButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`px-8 py-4 bg-sign-sun text-cosmic-dark rounded-lg font-bold text-xl animate-pulse-glow hover:bg-star-gold transition-colors ${className}`}
    >
      {children}
    </button>
  )
}
