'use client'

interface FormProgressProps {
  currentStep: number;
  totalSteps: number;
}

export default function FormProgress({ currentStep, totalSteps }: FormProgressProps) {
  const progress = (currentStep / totalSteps) * 100;

  return (
    <div className="w-full">
      <div className="flex justify-between mb-2">
        <span className="text-sm text-foreground/70">
          Step {currentStep} of {totalSteps}
        </span>
        <span className="text-sm text-foreground/70">
          {Math.round(progress)}%
        </span>
      </div>
      <div className="w-full bg-cosmic-darker rounded-full h-2">
        <div
          className="bg-star-gold h-2 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}
