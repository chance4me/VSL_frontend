'use client'

import { useState } from 'react';

interface Step1PersonalInfoProps {
  name: string;
  dateOfBirth: string;
  onNameChange: (name: string) => void;
  onDateOfBirthChange: (date: string) => void;
  errors: { name?: string; dateOfBirth?: string };
}

export default function Step1PersonalInfo({
  name,
  dateOfBirth,
  onNameChange,
  onDateOfBirthChange,
  errors,
}: Step1PersonalInfoProps) {
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onDateOfBirthChange(e.target.value);
  };

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="name" className="block text-foreground mb-2 font-semibold">
          Your First Name <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          id="name"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          className={`w-full px-4 py-3 bg-cosmic-darker border rounded-lg text-foreground focus:outline-none focus:ring-2 ${
            errors.name
              ? 'border-red-400 focus:ring-red-400'
              : 'border-cosmic-lighter focus:ring-star-yellow'
          }`}
          placeholder="Enter your first name"
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-400">{errors.name}</p>
        )}
      </div>

      <div>
        <label htmlFor="dateOfBirth" className="block text-foreground mb-2 font-semibold">
          Date of Birth <span className="text-red-400">*</span>
        </label>
        <input
          type="date"
          id="dateOfBirth"
          value={dateOfBirth}
          onChange={handleDateChange}
          max={new Date().toISOString().split('T')[0]}
          min="1900-01-01"
          className={`w-full px-4 py-3 bg-cosmic-darker border rounded-lg text-foreground focus:outline-none focus:ring-2 ${
            errors.dateOfBirth
              ? 'border-red-400 focus:ring-red-400'
              : 'border-cosmic-lighter focus:ring-star-yellow'
          }`}
        />
        {errors.dateOfBirth && (
          <p className="mt-1 text-sm text-red-400">{errors.dateOfBirth}</p>
        )}
      </div>
    </div>
  );
}
