import { ActivityLevel, FitnessGoalType } from '@/types';

/**
 * Calculate Basal Metabolic Rate (BMR) using Mifflin-St Jeor equation
 * @param weight Weight in kg
 * @param height Height in cm
 * @param age Age in years
 * @param gender 'male' or 'female'
 * @returns BMR in calories per day
 */
export function calculateBMR(
  weight: number,
  height: number,
  age: number,
  gender: 'male' | 'female'
): number {
  // Mifflin-St Jeor equation
  const baseBMR = 10 * weight + 6.25 * height - 5 * age;
  
  if (gender === 'male') {
    return baseBMR + 5;
  } else {
    return baseBMR - 161;
  }
}

/**
 * Get activity multiplier for TDEE calculation
 * @param activityLevel Activity level
 * @returns Multiplier value
 */
function getActivityMultiplier(activityLevel: ActivityLevel): number {
  const multipliers: Record<ActivityLevel, number> = {
    sedentary: 1.2,
    lightly_active: 1.375,
    moderately_active: 1.55,
    very_active: 1.725,
    extra_active: 1.9,
  };
  
  return multipliers[activityLevel];
}

/**
 * Calculate Total Daily Energy Expenditure (TDEE)
 * @param bmr Basal Metabolic Rate
 * @param activityLevel Activity level
 * @returns TDEE (maintenance calories) in calories per day
 */
export function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  const multiplier = getActivityMultiplier(activityLevel);
  return Math.round(bmr * multiplier);
}

/**
 * Calculate target calories based on fitness goal
 * @param tdee Total Daily Energy Expenditure (maintenance calories)
 * @param goalType Type of fitness goal: 'cut', 'bulk', or 'recomp'
 * @returns Target calories per day
 */
export function calculateTargetCalories(tdee: number, goalType: FitnessGoalType): number {
  switch (goalType) {
    case 'cut':
      // Deficit of ~500 calories (~10-15% reduction)
      return Math.round(tdee - 500);
    case 'bulk':
      // Surplus of ~500 calories (~10-15% increase)
      return Math.round(tdee + 500);
    case 'recomp':
      // Maintenance with slight variation (±100 calories)
      return Math.round(tdee);
    default:
      return tdee;
  }
}

/**
 * Calculate deficit or surplus percentage
 * @param maintenance Maintenance calories
 * @param target Target calories
 * @returns Percentage difference
 */
export function calculateDeficitOrSurplus(maintenance: number, target: number): number {
  const difference = target - maintenance;
  const percentage = (difference / maintenance) * 100;
  return Math.round(percentage * 10) / 10; // Round to 1 decimal place
}
