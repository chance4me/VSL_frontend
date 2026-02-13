'use client'

import type { Gender, Concern } from '@/lib/types/vsl.types';

interface Step3ConcernProps {
  gender: Gender;
  concern: Concern;
  onGenderChange: (gender: Gender) => void;
  onConcernChange: (concern: Concern) => void;
  errors: { gender?: string; concern?: string };
}

export default function Step3Concern({
  gender,
  concern,
  onGenderChange,
  onConcernChange,
  errors,
}: Step3ConcernProps) {
  const genders: { value: Gender; label: string }[] = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' },
  ];

  const concerns: { value: Concern; label: string }[] = [
    { value: 'work', label: 'Work' },
    { value: 'finance', label: 'Finance' },
    { value: 'love', label: 'Love' },
    { value: 'general', label: 'General' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-foreground mb-4 font-semibold">
          Your Gender <span className="text-red-400">*</span>
        </label>
        <div className="grid grid-cols-3 gap-4">
          {genders.map((g) => (
            <button
              key={g.value}
              type="button"
              onClick={() => onGenderChange(g.value)}
              className={`px-4 py-3 rounded-lg font-semibold transition-colors ${
                gender === g.value
                  ? 'bg-sign-sun text-cosmic-dark'
                  : 'bg-cosmic-darker text-foreground hover:bg-cosmic-lighter'
              } ${
                errors.gender ? 'ring-2 ring-red-400' : ''
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
        {errors.gender && (
          <p className="mt-2 text-sm text-red-400">{errors.gender}</p>
        )}
      </div>

      <div>
        <label className="block text-foreground mb-4 font-semibold">
          What's Your Main Concern? <span className="text-red-400">*</span>
        </label>
        <div className="grid grid-cols-2 gap-4">
          {concerns.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => onConcernChange(c.value)}
              className={`px-6 py-4 rounded-lg font-semibold transition-colors ${
                concern === c.value
                  ? 'bg-planet-blue text-white'
                  : 'bg-cosmic-darker text-foreground hover:bg-cosmic-lighter'
              } ${
                errors.concern ? 'ring-2 ring-red-400' : ''
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        {errors.concern && (
          <p className="mt-2 text-sm text-red-400">{errors.concern}</p>
        )}
        <p className="mt-2 text-sm text-foreground/60">
          Select the area of life you'd like to focus on
        </p>
      </div>
    </div>
  );
}
