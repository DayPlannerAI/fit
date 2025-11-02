import React from 'react';
import { FitnessGoal } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './Card';
import { Button } from './Button';
import { Target, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface CalorieDisplayProps {
  goal: FitnessGoal | null;
  onEdit?: () => void;
}

export const CalorieDisplay: React.FC<CalorieDisplayProps> = ({ goal, onEdit }) => {
  if (!goal) {
    return (
      <Card>
        <CardContent className="p-12 text-center text-muted-foreground">
          <Target className="h-10 w-10 mx-auto mb-4 opacity-40" />
          <p className="text-sm uppercase tracking-wider">No calorie goal set</p>
          <p className="text-xs mt-2">Complete your profile setup to get started</p>
        </CardContent>
      </Card>
    );
  }

  const getGoalIcon = () => {
    switch (goal.type) {
      case 'cut':
        return <TrendingDown className="h-5 w-5" />;
      case 'bulk':
        return <TrendingUp className="h-5 w-5" />;
      case 'recomp':
        return <Minus className="h-5 w-5" />;
    }
  };

  const deficitOrSurplus = goal.deficitOrSurplus || 0;
  const isPositive = deficitOrSurplus >= 0;

  return (
    <div className="space-y-px">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {getGoalIcon()}
              <div>
                <CardTitle className="text-xs uppercase tracking-wider mb-1">{goal.type}</CardTitle>
                <CardDescription className="text-xs">
                  {goal.type === 'cut' && 'Calorie deficit for fat loss'}
                  {goal.type === 'bulk' && 'Calorie surplus for muscle gain'}
                  {goal.type === 'recomp' && 'Maintenance calories for body recomposition'}
                </CardDescription>
              </div>
            </div>
            {onEdit && (
              <Button variant="ghost" size="sm" onClick={onEdit} className="!normal-case !tracking-normal">
                Edit
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-12">
            {/* Maintenance Calories */}
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground mb-4">Maintenance Calories</p>
              <div className="text-5xl font-light tracking-tight">
                {goal.maintenanceCalories.toLocaleString()}
                <span className="text-sm font-normal text-muted-foreground ml-2">kcal</span>
              </div>
            </div>

            {/* Target Calories */}
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground mb-4">Target Calories</p>
              <div className="text-5xl font-light tracking-tight">
                {goal.targetCalories.toLocaleString()}
                <span className="text-sm font-normal text-muted-foreground ml-2">kcal</span>
              </div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground mt-3">
                {isPositive ? '+' : ''}{deficitOrSurplus}% {isPositive ? 'surplus' : 'deficit'}
              </p>
            </div>

            {/* Difference */}
            <div className="pt-6 border-t border-border">
              <div className="flex justify-between items-center">
                <span className="text-xs uppercase tracking-wider text-muted-foreground">Daily Difference</span>
                <span className="text-lg font-light">
                  {isPositive ? '+' : ''}
                  {Math.abs(goal.targetCalories - goal.maintenanceCalories)} kcal
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Goal Information */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-xs uppercase tracking-wider text-muted-foreground">Goal Type</span>
              <span className="font-medium capitalize">{goal.type}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs uppercase tracking-wider text-muted-foreground">Created</span>
              <span className="font-light">
                {goal.createdAt.toLocaleDateString()}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
