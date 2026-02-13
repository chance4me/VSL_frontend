'use client'

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useVSLStore } from '@/store/vslStore';
import { apiClient } from '@/lib/api/client';
import Step1PersonalInfo from './Step1PersonalInfo';
import Step2BirthDetails from './Step2BirthDetails';
import Step3Concern from './Step3Concern';
import FormProgress from './FormProgress';
import { LoadingSpinner } from '@/components/shared';

export default function QuizForm() {
  const router = useRouter();
  const { userData, setUserData } = useVSLStore();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: userData?.name || '',
    dateOfBirth: userData?.dateOfBirth || '',
    timeOfBirth: userData?.timeOfBirth || '',
    birthLocation: userData?.birthLocation || { name: '', lat: 0, lng: 0 },
    gender: userData?.gender || 'other',
    concern: userData?.concern || 'general',
  });
  const [errors, setErrors] = useState<{
    name?: string;
    dateOfBirth?: string;
    timeOfBirth?: string;
    birthLocation?: string;
    gender?: string;
    concern?: string;
  }>({});

  const validateStep1 = () => {
    const newErrors: { name?: string; dateOfBirth?: string } = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required';
    } else {
      const date = new Date(formData.dateOfBirth);
      const today = new Date();
      if (date > today) {
        newErrors.dateOfBirth = 'Date of birth cannot be in the future';
      }
      if (date.getFullYear() < 1900) {
        newErrors.dateOfBirth = 'Please enter a valid date';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: { timeOfBirth?: string; birthLocation?: string } = {};

    if (!formData.timeOfBirth) {
      newErrors.timeOfBirth = 'Time of birth is required';
    }

    if (!formData.birthLocation.name.trim()) {
      newErrors.birthLocation = 'Birth location is required';
    } else if (formData.birthLocation.name.trim().length < 3) {
      newErrors.birthLocation = 'Please enter a valid location';
    }

    setErrors((prev) => ({ ...prev, ...newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  const validateStep3 = () => {
    const newErrors: { gender?: string; concern?: string } = {};

    if (!formData.gender) {
      newErrors.gender = 'Gender is required';
    }

    if (!formData.concern) {
      newErrors.concern = 'Concern is required';
    }

    setErrors((prev) => ({ ...prev, ...newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = async () => {
    console.log('ok1');
    if (currentStep === 1) {
      if (validateStep1()) {
        setUserData({
          ...userData!,
          name: formData.name.trim(),
          dateOfBirth: formData.dateOfBirth,
        } as any);
        setCurrentStep(2);
      }
    } else if (currentStep === 2) {
      if (validateStep2()) {
        setUserData({
          ...userData!,
          timeOfBirth: formData.timeOfBirth,
          birthLocation: formData.birthLocation,
        } as any);
        setCurrentStep(3);
      }
    } else if (currentStep === 3) {
        
        if (validateStep3()) {
          setIsSubmitting(true);
          try {
            if (!formData.birthLocation.name.trim()) {
              setErrors({ birthLocation: 'Birth location is required' });
              setIsSubmitting(false);
              return;
            }

            let lat = formData.birthLocation.lat;
            let lng = formData.birthLocation.lng;

            if (lat === 0 || lng === 0) {
              const defaultCoords: Record<string, { lat: number; lng: number }> = {
                'new york': { lat: 40.7128, lng: -74.0060 },
                'los angeles': { lat: 34.0522, lng: -118.2437 },
                'chicago': { lat: 41.8781, lng: -87.6298 },
                'london': { lat: 51.5074, lng: -0.1278 },
                'paris': { lat: 48.8566, lng: 2.3522 },
                'tokyo': { lat: 35.6762, lng: 139.6503 },
              };

              const locationLower = formData.birthLocation.name.toLowerCase();
              const found = Object.keys(defaultCoords).find(key => locationLower.includes(key));
              
              if (found) {
                lat = defaultCoords[found].lat;
                lng = defaultCoords[found].lng;
              } else {
                lat = 40.7128;
                lng = -74.0060;
              }
            }

            const completeUserData = {
              name: formData.name.trim(),
              dateOfBirth: formData.dateOfBirth,
              timeOfBirth: formData.timeOfBirth,
              birthLocation: {
                name: formData.birthLocation.name.trim(),
                lat: lat,
                lng: lng,
              },
              gender: formData.gender,
              concern: formData.concern,
            };

            console.log('Submitting data:', completeUserData);

            setUserData(completeUserData as any);
            
            const response = await apiClient.post<{ success: boolean; data: { sessionId: string } }>(
              '/api/quiz/submit',
              completeUserData
            );
            
            console.log('Response:', response);
            
            if (response.success && response.data?.sessionId) {
              console.log('Redirecting to:', `/vsl/${response.data.sessionId}`);
              router.push(`/vsl/${response.data.sessionId}`);
            } else {
              console.error('Invalid response structure:', response);
            }
        } catch (error) {
          console.error('Quiz submission error:', error);
          setErrors({ concern: 'Failed to submit. Please try again.' });
        } finally {
          setIsSubmitting(false);
        }
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleNameChange = (name: string) => {
    setFormData({ ...formData, name });
    if (errors.name) {
      setErrors({ ...errors, name: undefined });
    }
  };

  const handleDateOfBirthChange = (dateOfBirth: string) => {
    setFormData({ ...formData, dateOfBirth });
    if (errors.dateOfBirth) {
      setErrors({ ...errors, dateOfBirth: undefined });
    }
  };

  const handleTimeOfBirthChange = (timeOfBirth: string) => {
    setFormData({ ...formData, timeOfBirth });
    if (errors.timeOfBirth) {
      setErrors({ ...errors, timeOfBirth: undefined });
    }
  };

  const handleLocationChange = (location: { name: string; lat: number; lng: number }) => {
    setFormData({ ...formData, birthLocation: location });
    if (errors.birthLocation) {
      setErrors({ ...errors, birthLocation: undefined });
    }
  };

  const handleGenderChange = (gender: typeof formData.gender) => {
    setFormData({ ...formData, gender });
    if (errors.gender) {
      setErrors({ ...errors, gender: undefined });
    }
  };

  const handleConcernChange = (concern: typeof formData.concern) => {
    setFormData({ ...formData, concern });
    if (errors.concern) {
      setErrors({ ...errors, concern: undefined });
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-cosmic-light p-8 rounded-lg">
      <h2 className="text-3xl font-bold text-gradient mb-2 text-center">
        Your Personalized Natal Chart Reading
      </h2>
      <p className="text-foreground/70 text-center mb-8">
        Step {currentStep} of 3
      </p>

      <FormProgress currentStep={currentStep} totalSteps={3} />

      <div className="mt-8">
        {currentStep === 1 && (
          <Step1PersonalInfo
            name={formData.name}
            dateOfBirth={formData.dateOfBirth}
            onNameChange={handleNameChange}
            onDateOfBirthChange={handleDateOfBirthChange}
            errors={errors}
          />
        )}
        {currentStep === 2 && (
          <Step2BirthDetails
            timeOfBirth={formData.timeOfBirth}
            birthLocation={formData.birthLocation}
            onTimeOfBirthChange={handleTimeOfBirthChange}
            onLocationChange={handleLocationChange}
            errors={errors}
          />
        )}
        {currentStep === 3 && (
          <Step3Concern
            gender={formData.gender}
            concern={formData.concern}
            onGenderChange={handleGenderChange}
            onConcernChange={handleConcernChange}
            errors={errors}
          />
        )}
      </div>

      <div className="mt-8 flex justify-between">
        {currentStep > 1 && (
          <button
            onClick={handleBack}
            disabled={isSubmitting}
            className="px-6 py-3 bg-cosmic-darker text-foreground rounded-lg font-semibold hover:bg-cosmic-lighter transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Back
          </button>
        )}
        <div className={currentStep === 1 ? 'ml-auto' : ''}>
          <button
            onClick={handleNext}
            disabled={isSubmitting}
            className="px-6 py-3 bg-sign-sun text-cosmic-dark rounded-lg font-semibold hover:bg-star-gold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <LoadingSpinner size="sm" />
                Submitting...
              </>
            ) : (
              currentStep === 3 ? 'Submit' : 'Continue'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
