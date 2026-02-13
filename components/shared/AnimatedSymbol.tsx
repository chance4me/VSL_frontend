'use client'

interface AnimatedSymbolProps {
  imageUrl: string;
  alt?: string;
  type?: 'sun' | 'moon' | 'rising';
  className?: string;
}

export default function AnimatedSymbol({
  imageUrl,
  alt = 'Astrology Symbol',
  type = 'sun',
  className = '',
}: AnimatedSymbolProps) {
  return (
    <div className={`animate-rotate-in ${className}`}>
      <img
        src={imageUrl}
        alt={alt}
        className="w-full h-auto"
      />
    </div>
  )
}
