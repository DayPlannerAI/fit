import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from './Card';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon: Icon, description }) => {
  return (
    <Card>
      <CardContent className="p-8">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">{title}</p>
            <Icon className="h-5 w-5 text-muted-foreground" />
          </div>
          <p className="text-4xl font-light tracking-tight">{value}</p>
          {description && <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>}
        </div>
      </CardContent>
    </Card>
  );
};
