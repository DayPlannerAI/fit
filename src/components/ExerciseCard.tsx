import React from 'react';
import { Plus } from 'lucide-react';
import { Exercise } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './Card';
import { Button } from './Button';

interface ExerciseCardProps {
  exercise: Exercise;
  onAdd?: (exercise: Exercise) => void;
}

export const ExerciseCard: React.FC<ExerciseCardProps> = ({ exercise, onAdd }) => {
  const categoryColors = {
    strength: 'bg-blue-100 text-blue-800',
    cardio: 'bg-green-100 text-green-800',
    flexibility: 'bg-purple-100 text-purple-800',
    sports: 'bg-orange-100 text-orange-800',
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{exercise.name}</CardTitle>
            <CardDescription className="mt-1">{exercise.description}</CardDescription>
          </div>
          {onAdd && (
            <Button size="sm" onClick={() => onAdd(exercise)}>
              <Plus className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${categoryColors[exercise.category]}`}>
            {exercise.category}
          </span>
          <div className="text-sm text-muted-foreground">
            <p><strong>Muscle Groups:</strong> {exercise.muscleGroups.join(', ')}</p>
            {exercise.equipment && <p><strong>Equipment:</strong> {exercise.equipment}</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
