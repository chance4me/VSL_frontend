'use client'

interface Step2BirthDetailsProps {
  timeOfBirth: string;
  birthLocation: { name: string; lat: number; lng: number };
  onTimeOfBirthChange: (time: string) => void;
  onLocationChange: (location: { name: string; lat: number; lng: number }) => void;
  errors: { timeOfBirth?: string; birthLocation?: string };
}

export default function Step2BirthDetails({
  timeOfBirth,
  birthLocation,
  onTimeOfBirthChange,
  onLocationChange,
  errors,
}: Step2BirthDetailsProps) {
  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onTimeOfBirthChange(e.target.value);
  };

  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    onLocationChange({
      name,
      lat: birthLocation.lat,
      lng: birthLocation.lng,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="timeOfBirth" className="block text-foreground mb-2 font-semibold">
          Time of Birth <span className="text-red-400">*</span>
        </label>
        <input
          type="time"
          id="timeOfBirth"
          value={timeOfBirth}
          onChange={handleTimeChange}
          className={`w-full px-4 py-3 bg-cosmic-darker border rounded-lg text-foreground focus:outline-none focus:ring-2 ${
            errors.timeOfBirth
              ? 'border-red-400 focus:ring-red-400'
              : 'border-cosmic-lighter focus:ring-star-yellow'
          }`}
        />
        {errors.timeOfBirth && (
          <p className="mt-1 text-sm text-red-400">{errors.timeOfBirth}</p>
        )}
        <p className="mt-1 text-sm text-foreground/60">
          Enter the exact time you were born (if unknown, use 12:00 PM)
        </p>
      </div>

      <div>
        <label htmlFor="birthLocation" className="block text-foreground mb-2 font-semibold">
          Birth Location <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          id="birthLocation"
          value={birthLocation.name}
          onChange={handleLocationChange}
          className={`w-full px-4 py-3 bg-cosmic-darker border rounded-lg text-foreground focus:outline-none focus:ring-2 ${
            errors.birthLocation
              ? 'border-red-400 focus:ring-red-400'
              : 'border-cosmic-lighter focus:ring-star-yellow'
          }`}
          placeholder="City, State/Country (e.g., New York, NY)"
        />
        {errors.birthLocation && (
          <p className="mt-1 text-sm text-red-400">{errors.birthLocation}</p>
        )}
        <p className="mt-1 text-sm text-foreground/60">
          Enter the city and state/country where you were born
        </p>
      </div>
    </div>
  );
}
