'use client'

interface AnimatedChartProps {
  imageUrl: string;
  alt?: string;
  className?: string;
}

export default function AnimatedChart({
  imageUrl,
  alt = 'Natal Chart',
  className = '',
}: AnimatedChartProps) {
  return (
    <div className={`animate-scale-in ${className}`}>
      <img
        src={imageUrl}
        alt={alt}
        className="w-full h-auto rounded-lg"
      />
    </div>
  )
}
