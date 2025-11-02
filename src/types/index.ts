export interface Exercise {
  id: string;
  name: string;
  category: 'strength' | 'cardio' | 'flexibility' | 'sports';
  muscleGroups: string[];
  description: string;
  equipment?: string;
}

export interface WorkoutSet {
  id: string;
  reps?: number;
  weight?: number;
  duration?: number; // in seconds
  distance?: number; // in meters
  completed: boolean;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  sets: WorkoutSet[];
  notes?: string;
}

export interface Workout {
  id: string;
  name: string;
  date: Date;
  exercises: WorkoutExercise[];
  duration?: number; // in minutes
  notes?: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  targetDate: Date;
  completed: boolean;
  progress: number; // 0-100
}

export type ActivityLevel = 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' | 'extra_active';

export interface UserProfile {
  weight: number; // in kg
  height: number; // in cm
  age: number; // in years
  gender: 'male' | 'female';
  activityLevel: ActivityLevel;
}

export type FitnessGoalType = 'cut' | 'bulk' | 'recomp';

export interface FitnessGoal {
  type: FitnessGoalType;
  maintenanceCalories: number;
  targetCalories: number;
  deficitOrSurplus?: number; // percentage or absolute value
  createdAt: Date;
}

export interface UserStats {
  totalWorkouts: number;
  totalExercises: number;
  totalDuration: number; // in minutes
  currentStreak: number;
  longestStreak: number;
  maintenanceCalories?: number;
  targetCalories?: number;
  goalType?: FitnessGoalType;
}
