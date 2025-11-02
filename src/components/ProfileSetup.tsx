import React, { useState } from 'react';
import { UserProfile, ActivityLevel, FitnessGoal, FitnessGoalType } from '@/types';
import { calculateBMR, calculateTDEE, calculateTargetCalories, calculateDeficitOrSurplus } from '@/lib/calories';
import { storage } from '@/lib/storage';
import { Modal } from './Modal';
import { Input } from './Input';
import { Button } from './Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './Card';
import { ArrowRight, ArrowLeft } from 'lucide-react';

interface ProfileSetupProps {
  isOpen: boolean;
  onComplete: () => void;
  onClose?: () => void;
}

const ACTIVITY_LEVEL_DESCRIPTIONS: Record<ActivityLevel, string> = {
  sedentary: 'Little to no exercise (desk job, minimal movement)',
  lightly_active: 'Light exercise 1-3 days/week',
  moderately_active: 'Moderate exercise 3-5 days/week',
  very_active: 'Hard exercise 6-7 days/week',
  extra_active: 'Very hard exercise, physical job, or training 2x/day',
};

const GOAL_DESCRIPTIONS: Record<FitnessGoalType, string> = {
  cut: 'Lose fat while preserving muscle (calorie deficit)',
  bulk: 'Gain muscle mass (calorie surplus)',
  recomp: 'Body recomposition - maintain weight while changing body composition',
};

export const ProfileSetup: React.FC<ProfileSetupProps> = ({ isOpen, onComplete, onClose }) => {
  const [step, setStep] = useState(1);
  
  // Step 1: Basic Info
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  
  // Step 2: Activity Level
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderately_active');
  
  // Step 3 & 4: Calculated values
  const [maintenanceCalories, setMaintenanceCalories] = useState<number | null>(null);
  const [goalType, setGoalType] = useState<FitnessGoalType | null>(null);

  const handleStep1Next = () => {
    const w = parseFloat(weight);
    const h = parseFloat(height);
    const a = parseInt(age);
    
    if (!w || !h || !a || w <= 0 || h <= 0 || a <= 0) {
      alert('Please enter valid values for weight, height, and age');
      return;
    }
    
    setStep(2);
  };

  const handleStep2Next = () => {
    const w = parseFloat(weight);
    const h = parseFloat(height);
    const a = parseInt(age);
    
    // Calculate BMR and TDEE
    const bmr = calculateBMR(w, h, a, gender);
    const tdee = calculateTDEE(bmr, activityLevel);
    
    setMaintenanceCalories(tdee);
    setStep(3);
  };

  const handleStep3Next = () => {
    setStep(4);
  };

  const handleGoalSelect = (selectedGoal: FitnessGoalType) => {
    if (!maintenanceCalories) return;
    
    setGoalType(selectedGoal);
    const targetCalories = calculateTargetCalories(maintenanceCalories, selectedGoal);
    const deficitOrSurplus = calculateDeficitOrSurplus(maintenanceCalories, targetCalories);
    
    // Save profile
    const profile: UserProfile = {
      weight: parseFloat(weight),
      height: parseFloat(height),
      age: parseInt(age),
      gender,
      activityLevel,
    };
    storage.saveUserProfile(profile);
    
    // Save fitness goal
    const goal: FitnessGoal = {
      type: selectedGoal,
      maintenanceCalories,
      targetCalories,
      deficitOrSurplus,
      createdAt: new Date(),
    };
    storage.saveFitnessGoal(goal);
    
    // Complete setup
    onComplete();
  };

  const handlePrevious = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">Weight (kg)</label>
        <Input
          type="number"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          placeholder="e.g., 70"
          min="1"
          step="0.1"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-2">Height (cm)</label>
        <Input
          type="number"
          value={height}
          onChange={(e) => setHeight(e.target.value)}
          placeholder="e.g., 175"
          min="1"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-2">Age (years)</label>
        <Input
          type="number"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          placeholder="e.g., 30"
          min="1"
          max="120"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-2">Gender</label>
        <div className="flex gap-4 mt-2">
          <Button
            type="button"
            variant={gender === 'male' ? 'default' : 'secondary'}
            onClick={() => setGender('male')}
            className="flex-1"
          >
            Male
          </Button>
          <Button
            type="button"
            variant={gender === 'female' ? 'default' : 'secondary'}
            onClick={() => setGender('female')}
            className="flex-1"
          >
            Female
          </Button>
        </div>
      </div>
      <div className="flex justify-end gap-2 mt-8">
        <Button onClick={handleStep1Next} className="!normal-case !tracking-normal">
          Next <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground mb-4">
        Select your activity level based on your weekly exercise routine:
      </p>
          <div className="space-y-px">
            {(Object.keys(ACTIVITY_LEVEL_DESCRIPTIONS) as ActivityLevel[]).map((level) => (
              <Card
                key={level}
                className={`cursor-pointer transition-colors ${
                  activityLevel === level ? 'bg-secondary' : ''
                }`}
                onClick={() => setActivityLevel(level)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium capitalize mb-2 text-sm uppercase tracking-wider">
                        {level.replace('_', ' ')}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {ACTIVITY_LEVEL_DESCRIPTIONS[level]}
                      </p>
                    </div>
                    {activityLevel === level && (
                      <div className="w-1.5 h-1.5 bg-foreground ml-4 mt-2" />
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
      <div className="flex justify-between gap-2 mt-8">
        <Button variant="ghost" onClick={handlePrevious} className="!normal-case !tracking-normal">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Previous
        </Button>
        <Button onClick={handleStep2Next} className="!normal-case !tracking-normal">
          Next <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-xs uppercase tracking-wider mb-2">Maintenance Calories</CardTitle>
          <CardDescription className="text-sm">
            The number of calories you need to maintain your current weight
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-5xl font-light tracking-tight text-center py-8">
            {maintenanceCalories?.toLocaleString()}
            <span className="text-sm font-normal text-muted-foreground ml-2">kcal</span>
          </div>
          <p className="text-xs text-muted-foreground text-center mt-4 uppercase tracking-wider">
            {parseFloat(weight)}kg • {parseFloat(height)}cm • {parseInt(age)} years • {gender} • {activityLevel.replace('_', ' ')}
          </p>
        </CardContent>
      </Card>
      <div className="flex justify-between gap-2 mt-8">
        <Button variant="ghost" onClick={handlePrevious} className="!normal-case !tracking-normal">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Previous
        </Button>
        <Button onClick={handleStep3Next} className="!normal-case !tracking-normal">
          Next <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  );

  const renderStep4 = () => {
    if (!maintenanceCalories) return null;

    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground mb-4">
          What is your fitness goal? This will determine your target calorie intake:
        </p>
        <div className="space-y-px">
          {(['cut', 'bulk', 'recomp'] as FitnessGoalType[]).map((goal) => {
            const targetCalories = calculateTargetCalories(maintenanceCalories, goal);
            const deficitOrSurplus = calculateDeficitOrSurplus(maintenanceCalories, targetCalories);
            const isPositive = deficitOrSurplus >= 0;
            
            return (
              <Card
                key={goal}
                className={`cursor-pointer transition-colors ${
                  goalType === goal ? 'bg-secondary' : ''
                }`}
                onClick={() => handleGoalSelect(goal)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium capitalize mb-2 text-sm uppercase tracking-wider">
                        {goal}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                        {GOAL_DESCRIPTIONS[goal]}
                      </p>
                      <div className="space-y-1">
                        <div className="text-2xl font-light">
                          {targetCalories.toLocaleString()}
                          <span className="text-sm font-normal text-muted-foreground ml-2">kcal/day</span>
                        </div>
                        <div className="text-xs uppercase tracking-wider text-muted-foreground">
                          {isPositive ? '+' : ''}{deficitOrSurplus}% {isPositive ? 'surplus' : 'deficit'}
                        </div>
                      </div>
                    </div>
                    {goalType === goal && (
                      <div className="w-1.5 h-1.5 bg-foreground ml-4 mt-2" />
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        <div className="flex justify-between gap-2 mt-8">
          <Button variant="ghost" onClick={handlePrevious} className="!normal-case !tracking-normal">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>
          {onClose && (
            <Button variant="ghost" onClick={onClose} className="!normal-case !tracking-normal">
              Skip for now
            </Button>
          )}
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      // If no onClose provided, allow closing after completion or skip
      if (step === 4 && goalType) {
        // Already completed, allow closing
        onComplete();
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={`Setup Your Profile - Step ${step} of 4`}
      className="max-w-2xl"
    >
      <div className="space-y-12">
        {/* Progress indicator */}
        <div className="flex items-center justify-between">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center flex-1">
              <div
                className={`w-8 h-8 flex items-center justify-center font-medium text-sm border border-border ${
                  step >= s
                    ? 'bg-foreground text-background'
                    : 'bg-background text-muted-foreground'
                }`}
              >
                {s}
              </div>
              {s < 4 && (
                <div
                  className={`flex-1 h-px mx-4 ${
                    step > s ? 'bg-foreground' : 'bg-border'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step content */}
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        {step === 4 && renderStep4()}
      </div>
    </Modal>
  );
};
