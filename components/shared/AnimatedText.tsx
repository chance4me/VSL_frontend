'use client'

interface AnimatedTextProps {
  children: React.ReactNode;
  animation?: 'fade-in' | 'slide-in-up' | 'slide-in-down' | 'typewriter';
  delay?: number;
  className?: string;
}

export default function AnimatedText({
  children,
  animation = 'fade-in',
  delay = 0,
  className = '',
}: AnimatedTextProps) {
  const animationClass = `animate-${animation}`;
  const delayClass = delay > 0 ? `animation-delay-${Math.round(delay / 100) * 100}` : '';

  return (
    <div className={`${animationClass} ${delayClass} ${className}`}>
      {children}
    </div>
  )
}
