import { Workout, Exercise, Goal, UserProfile, FitnessGoal } from '@/types';

const STORAGE_KEYS = {
  WORKOUTS: 'fittrack_workouts',
  EXERCISES: 'fittrack_exercises',
  GOALS: 'fittrack_goals',
  USER_PROFILE: 'fittrack_user_profile',
  FITNESS_GOAL: 'fittrack_fitness_goal',
};

export const storage = {
  // Workouts
  getWorkouts(): Workout[] {
    const data = localStorage.getItem(STORAGE_KEYS.WORKOUTS);
    if (!data) return [];
    const workouts = JSON.parse(data);
    return workouts.map((w: any) => ({
      ...w,
      date: new Date(w.date),
    }));
  },

  saveWorkouts(workouts: Workout[]): void {
    localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(workouts));
  },

  addWorkout(workout: Workout): void {
    const workouts = this.getWorkouts();
    workouts.push(workout);
    this.saveWorkouts(workouts);
  },

  updateWorkout(id: string, updates: Partial<Workout>): void {
    const workouts = this.getWorkouts();
    const index = workouts.findIndex(w => w.id === id);
    if (index !== -1) {
      workouts[index] = { ...workouts[index], ...updates };
      this.saveWorkouts(workouts);
    }
  },

  deleteWorkout(id: string): void {
    const workouts = this.getWorkouts().filter(w => w.id !== id);
    this.saveWorkouts(workouts);
  },

  // Exercises
  getExercises(): Exercise[] {
    const data = localStorage.getItem(STORAGE_KEYS.EXERCISES);
    return data ? JSON.parse(data) : [];
  },

  saveExercises(exercises: Exercise[]): void {
    localStorage.setItem(STORAGE_KEYS.EXERCISES, JSON.stringify(exercises));
  },

  addExercise(exercise: Exercise): void {
    const exercises = this.getExercises();
    exercises.push(exercise);
    this.saveExercises(exercises);
  },

  // Goals
  getGoals(): Goal[] {
    const data = localStorage.getItem(STORAGE_KEYS.GOALS);
    if (!data) return [];
    const goals = JSON.parse(data);
    return goals.map((g: any) => ({
      ...g,
      targetDate: new Date(g.targetDate),
    }));
  },

  saveGoals(goals: Goal[]): void {
    localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
  },

  addGoal(goal: Goal): void {
    const goals = this.getGoals();
    goals.push(goal);
    this.saveGoals(goals);
  },

  updateGoal(id: string, updates: Partial<Goal>): void {
    const goals = this.getGoals();
    const index = goals.findIndex(g => g.id === id);
    if (index !== -1) {
      goals[index] = { ...goals[index], ...updates };
      this.saveGoals(goals);
    }
  },

  deleteGoal(id: string): void {
    const goals = this.getGoals().filter(g => g.id !== id);
    this.saveGoals(goals);
  },

  // User Profile
  getUserProfile(): UserProfile | null {
    const data = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
    return data ? JSON.parse(data) : null;
  },

  saveUserProfile(profile: UserProfile): void {
    localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
  },

  // Fitness Goal
  getFitnessGoal(): FitnessGoal | null {
    const data = localStorage.getItem(STORAGE_KEYS.FITNESS_GOAL);
    if (!data) return null;
    const goal = JSON.parse(data);
    return {
      ...goal,
      createdAt: new Date(goal.createdAt),
    };
  },

  saveFitnessGoal(goal: FitnessGoal): void {
    localStorage.setItem(STORAGE_KEYS.FITNESS_GOAL, JSON.stringify(goal));
  },

  // User Auth
  getUser(): { username: string } | null {
    const data = localStorage.getItem('fittrack_user');
    return data ? JSON.parse(data) : null;
  },

  saveUser(user: { username: string }): void {
    localStorage.setItem('fittrack_user', JSON.stringify(user));
  },
};
