import { useState, useEffect } from 'react';
import { Home, Dumbbell, Library, Target, Plus, Utensils, User as UserIcon, LogOut } from 'lucide-react';
import { Workout, Exercise, Goal, UserStats, FitnessGoal, WorkoutExercise } from './types';
import { storage } from './lib/storage';
import { defaultExercises } from './lib/exercises';
import { generateId } from './lib/utils';
import { Button } from './components/Button';
import { WorkoutCard } from './components/WorkoutCard';
import { ExerciseCard } from './components/ExerciseCard';
import { StatsCard } from './components/StatsCard';
import { Modal } from './components/Modal';
import { Input } from './components/Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './components/Card';
import { ProfileSetup } from './components/ProfileSetup';
import { CalorieDisplay } from './components/CalorieDisplay';
import { ExerciseSelector } from './components/ExerciseSelector';
import { Registration } from './components/Registration';

type View = 'dashboard' | 'workouts' | 'exercises' | 'goals' | 'nutrition' | 'account';

function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [stats, setStats] = useState<UserStats>({
    totalWorkouts: 0,
    totalExercises: 0,
    totalDuration: 0,
    currentStreak: 0,
    longestStreak: 0,
  });

  // Modals
  const [showNewWorkoutModal, setShowNewWorkoutModal] = useState(false);
  const [showNewGoalModal, setShowNewGoalModal] = useState(false);
  const [showProfileSetup, setShowProfileSetup] = useState(false);
  const [showExerciseSelector, setShowExerciseSelector] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null);
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);
  
  // Profile and Goal
  const [fitnessGoal, setFitnessGoal] = useState<FitnessGoal | null>(null);
  
  // User Auth
  const [user, setUser] = useState<{ username: string } | null>(null);
  const [showRegistration, setShowRegistration] = useState(false);

  // Form states
  const [newWorkoutName, setNewWorkoutName] = useState('');
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalDescription, setNewGoalDescription] = useState('');
  const [newGoalDate, setNewGoalDate] = useState('');

  // Load data on mount
  useEffect(() => {
    const loadedUser = storage.getUser();
    
    // Check if user is logged in
    if (!loadedUser) {
      setShowRegistration(true);
      return;
    }
    
    setUser(loadedUser);

    const loadedWorkouts = storage.getWorkouts();
    const loadedExercises = storage.getExercises();
    const loadedGoals = storage.getGoals();
    const loadedUserProfile = storage.getUserProfile();
    const loadedFitnessGoal = storage.getFitnessGoal();

    setWorkouts(loadedWorkouts);
    setGoals(loadedGoals);
    setFitnessGoal(loadedFitnessGoal);

    // Check if profile exists, show setup if not
    if (!loadedUserProfile) {
      setShowProfileSetup(true);
    }

    // Initialize exercises if empty
    if (loadedExercises.length === 0) {
      storage.saveExercises(defaultExercises);
      setExercises(defaultExercises);
    } else {
      setExercises(loadedExercises);
    }

    // Calculate stats
    const totalWorkouts = loadedWorkouts.length;
    const totalExercises = loadedWorkouts.reduce((sum, w) => sum + w.exercises.length, 0);
    const totalDuration = loadedWorkouts.reduce((sum, w) => sum + (w.duration || 0), 0);

    setStats({
      totalWorkouts,
      totalExercises,
      totalDuration,
      currentStreak: 0, // TODO: Calculate actual streak
      longestStreak: 0,
      maintenanceCalories: loadedFitnessGoal?.maintenanceCalories,
      targetCalories: loadedFitnessGoal?.targetCalories,
      goalType: loadedFitnessGoal?.type,
    });
  }, []);

  const handleProfileSetupComplete = () => {
    setShowProfileSetup(false);
    const loadedFitnessGoal = storage.getFitnessGoal();
    setFitnessGoal(loadedFitnessGoal);
    setStats(prev => ({
      ...prev,
      maintenanceCalories: loadedFitnessGoal?.maintenanceCalories,
      targetCalories: loadedFitnessGoal?.targetCalories,
      goalType: loadedFitnessGoal?.type,
    }));
  };

  const handleSignUp = (username: string, _password: string) => {
    // Save user (in a real app, you'd hash the password and send to a server)
    storage.saveUser({ username });
    setUser({ username });
    setShowRegistration(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('fittrack_user');
    setUser(null);
    setShowRegistration(true);
    setCurrentView('dashboard');
  };

  const handleCreateWorkout = () => {
    if (!newWorkoutName.trim()) return;

    const newWorkout: Workout = {
      id: generateId(),
      name: newWorkoutName,
      date: new Date(),
      exercises: [],
      completed: false,
    };

    storage.addWorkout(newWorkout);
    setWorkouts([...workouts, newWorkout]);
    setNewWorkoutName('');
    setShowNewWorkoutModal(false);
    setEditingWorkout(newWorkout);
    setShowExerciseSelector(true);
  };

  const handleExerciseSelect = (selectedExercises: WorkoutExercise[]) => {
    if (!editingWorkout) return;

    const updatedWorkout: Workout = {
      ...editingWorkout,
      exercises: [...editingWorkout.exercises, ...selectedExercises],
    };

    storage.updateWorkout(editingWorkout.id, updatedWorkout);
    const updatedWorkouts = workouts.map(w => w.id === editingWorkout.id ? updatedWorkout : w);
    setWorkouts(updatedWorkouts);
    
    // Update selected workout if it's the one being edited
    if (selectedWorkout && selectedWorkout.id === editingWorkout.id) {
      setSelectedWorkout(updatedWorkout);
    }
    
    setEditingWorkout(null);
  };

  const handleAddExercisesToWorkout = (workout: Workout) => {
    setEditingWorkout(workout);
    setShowExerciseSelector(true);
  };

  const handleDeleteWorkout = (id: string) => {
    storage.deleteWorkout(id);
    setWorkouts(workouts.filter(w => w.id !== id));
  };

  const handleCreateGoal = () => {
    if (!newGoalTitle.trim() || !newGoalDate) return;

    const newGoal: Goal = {
      id: generateId(),
      title: newGoalTitle,
      description: newGoalDescription,
      targetDate: new Date(newGoalDate),
      completed: false,
      progress: 0,
    };

    storage.addGoal(newGoal);
    setGoals([...goals, newGoal]);
    setNewGoalTitle('');
    setNewGoalDescription('');
    setNewGoalDate('');
    setShowNewGoalModal(false);
  };

  const handleDeleteGoal = (id: string) => {
    storage.deleteGoal(id);
    setGoals(goals.filter(g => g.id !== id));
  };

  const handleToggleGoal = (id: string) => {
    const goal = goals.find(g => g.id === id);
    if (goal) {
      const updated = { ...goal, completed: !goal.completed, progress: goal.completed ? 0 : 100 };
      storage.updateGoal(id, updated);
      setGoals(goals.map(g => g.id === id ? updated : g));
    }
  };

  const renderDashboard = () => (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-light tracking-tight mb-3">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Track your fitness journey</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-border">
        <StatsCard title="Total Workouts" value={stats.totalWorkouts} icon={Dumbbell} />
        <StatsCard title="Total Exercises" value={stats.totalExercises} icon={Library} />
        <StatsCard title="Total Time" value={`${stats.totalDuration}m`} icon={Home} />
        <StatsCard title="Current Streak" value={`${stats.currentStreak} days`} icon={Target} />
      </div>

      {stats.targetCalories && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-border">
          <StatsCard 
            title="Maintenance Calories" 
            value={`${stats.maintenanceCalories?.toLocaleString()}`} 
            icon={Utensils} 
            description="kcal per day"
          />
          <StatsCard 
            title="Target Calories" 
            value={`${stats.targetCalories.toLocaleString()}`} 
            icon={Target}
            description="kcal per day"
          />
          <StatsCard 
            title="Goal" 
            value={stats.goalType ? stats.goalType.charAt(0).toUpperCase() + stats.goalType.slice(1) : 'N/A'} 
            icon={Target}
            description="Current objective"
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-medium tracking-normal">Recent Workouts</h2>
            <Button onClick={() => setShowNewWorkoutModal(true)} size="sm" className="!normal-case !tracking-normal">
              <Plus className="h-4 w-4 mr-2" />
              New
            </Button>
          </div>
          <div className="space-y-4">
            {workouts.slice(-3).reverse().map(workout => (
              <WorkoutCard
                key={workout.id}
                workout={workout}
                onDelete={handleDeleteWorkout}
                onClick={setSelectedWorkout}
              />
            ))}
            {workouts.length === 0 && (
              <Card>
                <CardContent className="p-6 text-center text-muted-foreground">
                  No workouts yet. Create your first workout to get started!
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-medium tracking-normal">Goals</h2>
            <Button onClick={() => setShowNewGoalModal(true)} size="sm" className="!normal-case !tracking-normal">
              <Plus className="h-4 w-4 mr-2" />
              New
            </Button>
          </div>
          <div className="space-y-4">
            {goals.map(goal => (
              <Card key={goal.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold">{goal.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{goal.description}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        Target: {goal.targetDate.toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant={goal.completed ? 'default' : 'secondary'}
                        onClick={() => handleToggleGoal(goal.id)}
                      >
                        {goal.completed ? '✓' : '○'}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteGoal(goal.id)}
                      >
                        ×
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {goals.length === 0 && (
              <Card>
                <CardContent className="p-6 text-center text-muted-foreground">
                  No goals yet. Set your first fitness goal!
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderWorkouts = () => (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-light tracking-tight mb-3">Workouts</h1>
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-muted-foreground">View and manage your workout history</p>
          <Button onClick={() => setShowNewWorkoutModal(true)} size="sm" className="!normal-case !tracking-normal">
            <Plus className="h-4 w-4 mr-2" />
            New
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {workouts.map(workout => (
          <WorkoutCard
            key={workout.id}
            workout={workout}
            onDelete={handleDeleteWorkout}
            onClick={setSelectedWorkout}
          />
        ))}
        {workouts.length === 0 && (
          <Card className="col-span-full">
            <CardContent className="p-12 text-center">
              <Dumbbell className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No workouts yet</h3>
              <p className="text-muted-foreground mb-4">Create your first workout to start tracking your fitness journey</p>
              <Button onClick={() => setShowNewWorkoutModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Workout
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );

  const renderExercises = () => (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-light tracking-tight mb-3">Exercise Library</h1>
        <p className="text-sm text-muted-foreground">Browse available exercises</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {exercises.map(exercise => (
          <ExerciseCard key={exercise.id} exercise={exercise} />
        ))}
      </div>
    </div>
  );

  const renderNutrition = () => (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-light tracking-tight mb-3">Nutrition</h1>
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-muted-foreground">Track your calorie goals and nutrition plan</p>
          <Button onClick={() => setShowProfileSetup(true)} size="sm" className="!normal-case !tracking-normal">
            Edit Profile
          </Button>
        </div>
      </div>

      <CalorieDisplay 
        goal={fitnessGoal} 
        onEdit={() => setShowProfileSetup(true)}
      />
    </div>
  );

  const renderGoals = () => (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-light tracking-tight mb-3">Goals</h1>
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-muted-foreground">Set and track your fitness goals</p>
          <Button onClick={() => setShowNewGoalModal(true)} size="sm" className="!normal-case !tracking-normal">
            <Plus className="h-4 w-4 mr-2" />
            New
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {goals.map(goal => (
          <Card key={goal.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className={goal.completed ? 'line-through text-muted-foreground' : ''}>
                    {goal.title}
                  </CardTitle>
                  <CardDescription className="mt-2">{goal.description}</CardDescription>
                </div>
                <Button
                  size="sm"
                  variant={goal.completed ? 'default' : 'secondary'}
                  onClick={() => handleToggleGoal(goal.id)}
                >
                  {goal.completed ? '✓' : '○'}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Target Date:</span>
                  <span>{goal.targetDate.toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Progress:</span>
                  <span>{goal.progress}%</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all"
                    style={{ width: `${goal.progress}%` }}
                  />
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  className="w-full mt-4"
                  onClick={() => handleDeleteGoal(goal.id)}
                >
                  Delete Goal
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {goals.length === 0 && (
          <Card className="col-span-full">
            <CardContent className="p-12 text-center">
              <Target className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No goals yet</h3>
              <p className="text-muted-foreground mb-4">Set your first fitness goal to stay motivated</p>
              <Button onClick={() => setShowNewGoalModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Goal
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );

  // Show registration if user not logged in
  if (showRegistration) {
    return <Registration onSignUp={handleSignUp} />;
  }

  const renderAccount = () => (
    <div className="space-y-12">
      <div>
        <h1 className="text-3xl font-light tracking-tight mb-3">Account</h1>
        <p className="text-sm text-muted-foreground">Manage your account settings</p>
      </div>

      <Card>
        <CardContent className="p-8">
          <div className="space-y-6">
            <div>
              <label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">
                Username
              </label>
              <div className="flex items-center gap-3">
                <UserIcon className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium text-lg">{user?.username}</span>
              </div>
            </div>

            <div className="pt-6 border-t border-border">
              <Button
                variant="secondary"
                onClick={handleLogout}
                className="w-full !normal-case !tracking-normal"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Log Out
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col pb-20 safe-area-inset-bottom">
      {/* Top Header - Only on Dashboard */}
      {currentView === 'dashboard' && (
        <nav className="border-b border-border">
          <div className="container mx-auto px-6 py-6">
            <div className="flex items-center gap-3">
              <Dumbbell className="h-6 w-6" />
              <span className="text-lg font-medium tracking-normal">FitTrack</span>
            </div>
          </div>
        </nav>
      )}

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-6 py-8">
        {currentView === 'dashboard' && renderDashboard()}
        {currentView === 'workouts' && renderWorkouts()}
        {currentView === 'exercises' && renderExercises()}
        {currentView === 'goals' && renderGoals()}
        {currentView === 'nutrition' && renderNutrition()}
        {currentView === 'account' && renderAccount()}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background border-t border-border z-50">
        <div className="grid grid-cols-5 h-16">
          <button
            onClick={() => setCurrentView('dashboard')}
            className={`flex flex-col items-center justify-center gap-1 transition-colors ${
              currentView === 'dashboard'
                ? 'bg-foreground text-background'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Home className="h-5 w-5" />
            <span className="text-xs uppercase tracking-wider">Home</span>
          </button>
          <button
            onClick={() => setCurrentView('workouts')}
            className={`flex flex-col items-center justify-center gap-1 transition-colors ${
              currentView === 'workouts'
                ? 'bg-foreground text-background'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Dumbbell className="h-5 w-5" />
            <span className="text-xs uppercase tracking-wider">Workouts</span>
          </button>
          <button
            onClick={() => setCurrentView('exercises')}
            className={`flex flex-col items-center justify-center gap-1 transition-colors ${
              currentView === 'exercises'
                ? 'bg-foreground text-background'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Library className="h-5 w-5" />
            <span className="text-xs uppercase tracking-wider">Exercises</span>
          </button>
          <button
            onClick={() => setCurrentView('goals')}
            className={`flex flex-col items-center justify-center gap-1 transition-colors ${
              currentView === 'goals'
                ? 'bg-foreground text-background'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Target className="h-5 w-5" />
            <span className="text-xs uppercase tracking-wider">Goals</span>
          </button>
          <button
            onClick={() => setCurrentView('nutrition')}
            className={`flex flex-col items-center justify-center gap-1 transition-colors ${
              currentView === 'nutrition'
                ? 'bg-foreground text-background'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Utensils className="h-5 w-5" />
            <span className="text-xs uppercase tracking-wider">Nutrition</span>
          </button>
        </div>
      </nav>

      {/* Account Button - Fixed Top Right */}
      <button
        onClick={() => setCurrentView('account')}
        className="fixed top-6 right-6 z-40 bg-background border border-border p-3 hover:bg-secondary transition-colors"
      >
        <UserIcon className="h-5 w-5" />
      </button>

      {/* New Workout Modal */}
      <Modal
        isOpen={showNewWorkoutModal}
        onClose={() => setShowNewWorkoutModal(false)}
        title="Create New Workout"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Workout Name</label>
            <Input
              value={newWorkoutName}
              onChange={(e) => setNewWorkoutName(e.target.value)}
              placeholder="e.g., Morning Routine, Leg Day"
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setShowNewWorkoutModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateWorkout}>Create Workout</Button>
          </div>
        </div>
      </Modal>

      {/* New Goal Modal */}
      <Modal
        isOpen={showNewGoalModal}
        onClose={() => setShowNewGoalModal(false)}
        title="Create New Goal"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Goal Title</label>
            <Input
              value={newGoalTitle}
              onChange={(e) => setNewGoalTitle(e.target.value)}
              placeholder="e.g., Lose 10 pounds"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <Input
              value={newGoalDescription}
              onChange={(e) => setNewGoalDescription(e.target.value)}
              placeholder="Describe your goal..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Target Date</label>
            <Input
              type="date"
              value={newGoalDate}
              onChange={(e) => setNewGoalDate(e.target.value)}
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setShowNewGoalModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateGoal}>Create Goal</Button>
          </div>
        </div>
      </Modal>

      {/* Workout Detail Modal */}
      {selectedWorkout && (
        <Modal
          isOpen={!!selectedWorkout}
          onClose={() => setSelectedWorkout(null)}
          title={selectedWorkout.name}
          className="max-w-2xl"
        >
          <div className="space-y-6">
            <div className="text-sm text-muted-foreground">
              <p>Date: {selectedWorkout.date.toLocaleDateString()}</p>
              {selectedWorkout.duration && <p>Duration: {selectedWorkout.duration} minutes</p>}
            </div>
            
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium tracking-normal">Exercises</h3>
              <Button
                size="sm"
                onClick={() => handleAddExercisesToWorkout(selectedWorkout)}
                className="!normal-case !tracking-normal"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Exercises
              </Button>
            </div>
            
            {selectedWorkout.exercises.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-sm uppercase tracking-wider mb-2">No exercises added yet</p>
                <p className="text-xs">Add exercises by category and muscle group</p>
              </div>
            ) : (
              <div className="space-y-px">
                {selectedWorkout.exercises.map((workoutExercise) => {
                  const exercise = exercises.find(e => e.id === workoutExercise.exerciseId);
                  if (!exercise) return null;
                  
                  return (
                    <Card key={workoutExercise.id}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium mb-1">{exercise.name}</h4>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                              {exercise.description}
                            </p>
                            <div className="flex gap-2 mt-2">
                              <span className="text-xs uppercase tracking-wider text-muted-foreground">
                                {exercise.category}
                              </span>
                              <span className="text-xs text-muted-foreground">•</span>
                              <span className="text-xs text-muted-foreground">
                                {exercise.muscleGroups.join(', ')}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">
                              {workoutExercise.sets.length} set{workoutExercise.sets.length !== 1 ? 's' : ''}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const updatedWorkout: Workout = {
                                ...selectedWorkout,
                                exercises: selectedWorkout.exercises.filter(e => e.id !== workoutExercise.id),
                              };
                              storage.updateWorkout(selectedWorkout.id, updatedWorkout);
                              setWorkouts(workouts.map(w => w.id === selectedWorkout.id ? updatedWorkout : w));
                              setSelectedWorkout(updatedWorkout);
                            }}
                            className="!normal-case !tracking-normal"
                          >
                            Remove
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
            
            {selectedWorkout.notes && (
              <div>
                <h3 className="font-semibold mb-2">Notes</h3>
                <p className="text-sm text-muted-foreground">{selectedWorkout.notes}</p>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Profile Setup Modal */}
      <ProfileSetup
        isOpen={showProfileSetup}
        onComplete={handleProfileSetupComplete}
        onClose={() => setShowProfileSetup(false)}
      />

      {/* Exercise Selector Modal */}
      <ExerciseSelector
        isOpen={showExerciseSelector}
        onClose={() => {
          setShowExerciseSelector(false);
          setEditingWorkout(null);
        }}
        exercises={exercises}
        onSelect={handleExerciseSelect}
      />

    </div>
  );
}

export default App;
