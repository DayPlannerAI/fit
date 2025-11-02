import React, { useState, useMemo } from 'react';
import { Exercise, WorkoutExercise } from '@/types';
import { generateId } from '@/lib/utils';
import { Modal } from './Modal';
import { Button } from './Button';
import { Card, CardContent } from './Card';
import { Input } from './Input';
import { ArrowRight, ArrowLeft, Check, Search } from 'lucide-react';

interface ExerciseSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  exercises: Exercise[];
  onSelect: (selectedExercises: WorkoutExercise[]) => void;
}

const STRENGTH_MUSCLE_GROUPS = [
  'Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 
  'Quadriceps', 'Hamstrings', 'Glutes', 'Core', 'Abs', 'Forearms'
];

const CARDIO_MUSCLE_GROUPS = [
  'Cardiovascular', 'Legs', 'Coordination', 'Full Body'
];

const FLEXIBILITY_MUSCLE_GROUPS = [
  'Full Body', 'Legs', 'Back', 'Shoulders', 'Core'
];

export const ExerciseSelector: React.FC<ExerciseSelectorProps> = ({
  isOpen,
  onClose,
  exercises,
  onSelect,
}) => {
  const [step, setStep] = useState<'category' | 'muscleGroup' | 'exercise'>('category');
  const [selectedCategory, setSelectedCategory] = useState<Exercise['category'] | null>(null);
  const [selectedMuscleGroup, setSelectedMuscleGroup] = useState<string | null>(null);
  const [selectedExerciseIds, setSelectedExerciseIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');

  // Get available muscle groups based on category
  const availableMuscleGroups = useMemo(() => {
    if (!selectedCategory) return [];
    
    const categoryExercises = exercises.filter(e => e.category === selectedCategory);
    const muscleGroups = new Set<string>();
    
    categoryExercises.forEach(ex => {
      ex.muscleGroups.forEach(mg => muscleGroups.add(mg));
    });
    
    if (selectedCategory === 'strength') {
      return STRENGTH_MUSCLE_GROUPS.filter(mg => muscleGroups.has(mg));
    } else if (selectedCategory === 'cardio') {
      return CARDIO_MUSCLE_GROUPS.filter(mg => muscleGroups.has(mg));
    } else if (selectedCategory === 'flexibility') {
      return FLEXIBILITY_MUSCLE_GROUPS.filter(mg => muscleGroups.has(mg));
    }
    
    return Array.from(muscleGroups);
  }, [selectedCategory, exercises]);

  // Get available exercises based on category and muscle group, with search filter
  const availableExercises = useMemo(() => {
    if (!selectedCategory) return [];
    
    let filtered = exercises.filter(ex => ex.category === selectedCategory);
    
    // If muscle group is selected, filter by it
    if (selectedMuscleGroup) {
      filtered = filtered.filter(ex => ex.muscleGroups.includes(selectedMuscleGroup));
    }
    
    // Apply search filter if query exists
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(ex => 
        ex.name.toLowerCase().includes(query) ||
        ex.description.toLowerCase().includes(query) ||
        ex.muscleGroups.some(mg => mg.toLowerCase().includes(query))
      );
    }
    
    return filtered;
  }, [selectedCategory, selectedMuscleGroup, exercises, searchQuery]);

  // Get search suggestions (exercises that match the query)
  const searchSuggestions = useMemo(() => {
    if (!selectedCategory || !searchQuery.trim()) return [];
    
    const query = searchQuery.toLowerCase().trim();
    const categoryExercises = exercises.filter(ex => ex.category === selectedCategory);
    
    return categoryExercises
      .filter(ex => 
        ex.name.toLowerCase().startsWith(query) ||
        ex.name.toLowerCase().includes(query)
      )
      .slice(0, 5); // Limit to 5 suggestions
  }, [selectedCategory, searchQuery, exercises]);

  const handleCategorySelect = (category: Exercise['category']) => {
    setSelectedCategory(category);
    setSelectedMuscleGroup(null);
    setSearchQuery('');
    setStep('muscleGroup');
  };

  const handleMuscleGroupSelect = (muscleGroup: string) => {
    setSelectedMuscleGroup(muscleGroup);
    setSearchQuery('');
    setStep('exercise');
  };

  const handleSearchSelect = (exercise: Exercise) => {
    setSearchQuery(exercise.name);
    // Find the primary muscle group for this exercise
    const primaryMuscleGroup = exercise.muscleGroups[0];
    setSelectedMuscleGroup(primaryMuscleGroup);
    setStep('exercise');
  };

  const handleExerciseToggle = (exerciseId: string) => {
    const newSet = new Set(selectedExerciseIds);
    if (newSet.has(exerciseId)) {
      newSet.delete(exerciseId);
    } else {
      newSet.add(exerciseId);
    }
    setSelectedExerciseIds(newSet);
  };

  const handleAddExercises = () => {
    const workoutExercises: WorkoutExercise[] = Array.from(selectedExerciseIds).map(exerciseId => ({
      id: generateId(),
      exerciseId,
      sets: [],
    }));
    
    onSelect(workoutExercises);
    handleReset();
    onClose();
  };

  const handleReset = () => {
    setStep('category');
    setSelectedCategory(null);
    setSelectedMuscleGroup(null);
    setSelectedExerciseIds(new Set());
    setSearchQuery('');
  };

  const handleBack = () => {
    if (step === 'exercise') {
      setStep('muscleGroup');
      setSelectedExerciseIds(new Set());
      setSearchQuery('');
    } else if (step === 'muscleGroup') {
      setStep('category');
      setSelectedMuscleGroup(null);
      setSearchQuery('');
    }
  };

  const renderCategorySelection = () => (
    <div className="space-y-px">
      {(['strength', 'cardio', 'flexibility'] as Exercise['category'][]).map((category) => (
        <Card
          key={category}
          className="cursor-pointer transition-colors hover:bg-secondary"
          onClick={() => handleCategorySelect(category)}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-medium capitalize text-sm uppercase tracking-wider">
                {category}
              </h3>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderMuscleGroupSelection = () => (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBack}
          className="!normal-case !tracking-normal"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <span className="text-sm text-muted-foreground uppercase tracking-wider">
          {selectedCategory}
        </span>
      </div>

      {/* Search Bar - Shows after selecting category */}
      <div className="relative mb-4">
        <Search className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            if (e.target.value.trim()) {
              setStep('exercise');
              setSelectedMuscleGroup(null);
            }
          }}
          placeholder="Search exercises..."
          className="pl-8"
        />
        
        {/* Search Suggestions */}
        {searchQuery.trim() && searchSuggestions.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-background border border-border max-h-60 overflow-y-auto">
            {searchSuggestions.map((exercise) => (
              <div
                key={exercise.id}
                className="p-4 cursor-pointer hover:bg-secondary border-b border-border transition-colors"
                onClick={() => handleSearchSelect(exercise)}
              >
                <div className="font-medium mb-1">{exercise.name}</div>
                <div className="text-xs text-muted-foreground">
                  {exercise.muscleGroups.join(', ')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="space-y-px">
        {availableMuscleGroups.map((muscleGroup) => (
          <Card
            key={muscleGroup}
            className="cursor-pointer transition-colors hover:bg-secondary"
            onClick={() => handleMuscleGroupSelect(muscleGroup)}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-sm uppercase tracking-wider">
                  {muscleGroup}
                </h3>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderExerciseSelection = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="!normal-case !tracking-normal"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <span className="text-sm text-muted-foreground uppercase tracking-wider">
            {selectedMuscleGroup || 'All Exercises'}
          </span>
        </div>
      </div>


      {availableExercises.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-sm uppercase tracking-wider mb-2">No exercises found</p>
          <p className="text-xs">Try adjusting your search or muscle group selection</p>
        </div>
      ) : (
        <div className="space-y-px">
        {availableExercises.map((exercise) => {
          const isSelected = selectedExerciseIds.has(exercise.id);
          return (
            <Card
              key={exercise.id}
              className={`cursor-pointer transition-colors ${
                isSelected ? 'bg-secondary' : 'hover:bg-secondary/50'
              }`}
              onClick={() => handleExerciseToggle(exercise.id)}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium mb-1">{exercise.name}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {exercise.description}
                    </p>
                    {exercise.equipment && (
                      <p className="text-xs text-muted-foreground mt-2 uppercase tracking-wider">
                        Equipment: {exercise.equipment}
                      </p>
                    )}
                  </div>
                  {isSelected && (
                    <div className="ml-4">
                      <Check className="h-5 w-5" />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
        </div>
      )}

      {selectedExerciseIds.size > 0 && (
        <div className="flex justify-end gap-2 mt-8 pt-6 border-t border-border">
          <Button
            variant="ghost"
            onClick={handleReset}
            className="!normal-case !tracking-normal"
          >
            Clear
          </Button>
          <Button
            onClick={handleAddExercises}
            className="!normal-case !tracking-normal"
          >
            Add {selectedExerciseIds.size} Exercise{selectedExerciseIds.size > 1 ? 's' : ''}
          </Button>
        </div>
      )}
    </div>
  );

  if (!isOpen) return null;

  const getTitle = () => {
    if (step === 'category') return 'Select Category';
    if (step === 'muscleGroup') return `Select Muscle Group - ${selectedCategory}`;
    if (step === 'exercise') return `Select Exercises - ${selectedMuscleGroup}`;
    return 'Add Exercises';
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        handleReset();
        onClose();
      }}
      title={getTitle()}
      className="max-w-2xl"
    >
      <div className="space-y-6">
        {step === 'category' && renderCategorySelection()}
        {step === 'muscleGroup' && renderMuscleGroupSelection()}
        {step === 'exercise' && renderExerciseSelection()}
      </div>
    </Modal>
  );
};

