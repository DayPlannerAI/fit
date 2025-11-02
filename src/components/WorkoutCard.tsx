import React from 'react';
import { format } from 'date-fns';
import { Calendar, Clock, Dumbbell, Trash2 } from 'lucide-react';
import { Workout } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from './Card';
import { Button } from './Button';

interface WorkoutCardProps {
  workout: Workout;
  onDelete: (id: string) => void;
  onClick: (workout: Workout) => void;
}

export const WorkoutCard: React.FC<WorkoutCardProps> = ({ workout, onDelete, onClick }) => {
  return (
    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onClick(workout)}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-xl">{workout.name}</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(workout.id);
            }}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span>{format(workout.date, 'PPP')}</span>
          </div>
          <div className="flex items-center gap-2">
            <Dumbbell className="h-4 w-4" />
            <span>{workout.exercises.length} exercises</span>
          </div>
          {workout.duration && (
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>{workout.duration} minutes</span>
            </div>
          )}
        </div>
        {workout.notes && (
          <p className="mt-3 text-sm text-muted-foreground line-clamp-2">{workout.notes}</p>
        )}
      </CardContent>
    </Card>
  );
};
