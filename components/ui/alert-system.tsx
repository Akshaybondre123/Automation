import React from 'react';
import { Alert, AlertType, AlertPriority } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  AlertTriangle, 
  CheckCircle, 
  Info, 
  X, 
  Eye,
  Clock 
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Alert Icon Component - Single Responsibility
interface AlertIconProps {
  type: AlertType;
  className?: string;
}

function AlertIcon({ type, className }: AlertIconProps) {
  const icons = {
    warning: AlertTriangle,
    success: CheckCircle,
    info: Info,
    error: AlertTriangle
  };
  
  const Icon = icons[type];
  return <Icon className={className} />;
}

// Priority Badge Component - Single Responsibility  
interface PriorityBadgeProps {
  priority: AlertPriority;
}

function PriorityBadge({ priority }: PriorityBadgeProps) {
  const variants = {
    high: 'destructive',
    medium: 'secondary',
    low: 'outline'
  } as const;

  const colors = {
    high: 'bg-red-100 text-red-800 border-red-200',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    low: 'bg-gray-100 text-gray-600 border-gray-200'
  };

  return (
    <Badge 
      variant={variants[priority]} 
      className={cn('text-xs', colors[priority])}
    >
      {priority.toUpperCase()}
    </Badge>
  );
}

// Alert Actions Component - Interface Segregation
interface AlertActionsProps {
  alert: Alert;
  onMarkAsRead?: (id: string) => void;
  onDismiss?: (id: string) => void;
  showMarkAsRead?: boolean;
  showDismiss?: boolean;
}

function AlertActions({ 
  alert, 
  onMarkAsRead, 
  onDismiss, 
  showMarkAsRead = true,
  showDismiss = true 
}: AlertActionsProps) {
  return (
    <div className="flex items-center gap-2">
      {showMarkAsRead && !alert.isRead && onMarkAsRead && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onMarkAsRead(alert.id)}
          className="h-8 px-2"
        >
          <Eye className="h-3 w-3 mr-1" />
          Mark Read
        </Button>
      )}
      {showDismiss && onDismiss && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDismiss(alert.id)}
          className="h-8 px-2 text-muted-foreground hover:text-destructive"
        >
          <X className="h-3 w-3" />
        </Button>
      )}
    </div>
  );
}

// Main Alert Item Component
interface AlertItemProps {
  alert: Alert;
  onMarkAsRead?: (id: string) => void;
  onDismiss?: (id: string) => void;
  showActions?: boolean;
  compact?: boolean;
}

export function AlertItem({ 
  alert, 
  onMarkAsRead, 
  onDismiss, 
  showActions = true,
  compact = false 
}: AlertItemProps) {
  const typeStyles = {
    warning: 'border-l-yellow-500 bg-yellow-50',
    success: 'border-l-green-500 bg-green-50',
    info: 'border-l-blue-500 bg-blue-50',
    error: 'border-l-red-500 bg-red-50'
  };

  const iconStyles = {
    warning: 'text-yellow-600',
    success: 'text-green-600',
    info: 'text-blue-600',
    error: 'text-red-600'
  };

  return (
    <Card className={cn(
      'border-l-4 transition-all duration-200 hover:shadow-md',
      typeStyles[alert.type],
      !alert.isRead && 'shadow-sm',
      alert.isRead && 'opacity-75'
    )}>
      <CardContent className={cn('p-4', compact && 'p-3')}>
        <div className="flex items-start gap-3">
          <AlertIcon 
            type={alert.type} 
            className={cn('h-5 w-5 mt-0.5 flex-shrink-0', iconStyles[alert.type])} 
          />
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                <PriorityBadge priority={alert.priority} />
                {!alert.isRead && (
                  <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                {new Date(alert.timestamp).toLocaleDateString()}
              </div>
            </div>
            
            <p className={cn(
              'text-sm text-gray-900 mb-2 leading-relaxed',
              compact && 'text-xs'
            )}>
              {alert.message}
            </p>
            
            {alert.action && !compact && (
              <p className="text-xs text-muted-foreground italic">
                💡 {alert.action}
              </p>
            )}
          </div>

          {showActions && (
            <AlertActions
              alert={alert}
              onMarkAsRead={onMarkAsRead}
              onDismiss={onDismiss}
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Alert List Component - Open/Closed Principle
interface AlertListProps {
  alerts: Alert[];
  onMarkAsRead?: (id: string) => void;
  onDismiss?: (id: string) => void;
  showActions?: boolean;
  compact?: boolean;
  emptyMessage?: string;
  className?: string;
}

export function AlertList({ 
  alerts, 
  onMarkAsRead, 
  onDismiss, 
  showActions = true,
  compact = false,
  emptyMessage = "No alerts to display",
  className 
}: AlertListProps) {
  if (alerts.length === 0) {
    return (
      <div className={cn(
        'flex items-center justify-center p-8 text-center text-muted-foreground',
        className
      )}>
        <div>
          <Info className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p>{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-3', className)}>
      {alerts.map((alert) => (
        <AlertItem
          key={alert.id}
          alert={alert}
          onMarkAsRead={onMarkAsRead}
          onDismiss={onDismiss}
          showActions={showActions}
          compact={compact}
        />
      ))}
    </div>
  );
}

// Alert Summary Component
interface AlertSummaryProps {
  alerts: Alert[];
  className?: string;
}

export function AlertSummary({ alerts, className }: AlertSummaryProps) {
  const stats = alerts.reduce((acc, alert) => {
    acc[alert.priority] = (acc[alert.priority] || 0) + 1;
    if (!alert.isRead) acc.unread += 1;
    return acc;
  }, { high: 0, medium: 0, low: 0, unread: 0 } as Record<string, number>);

  return (
    <div className={cn('flex items-center gap-4', className)}>
      <div className="flex items-center gap-2">
        <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
        <span className="text-sm text-muted-foreground">
          {stats.unread} unread
        </span>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="destructive" className="text-xs">
          {stats.high} High
        </Badge>
        <Badge variant="secondary" className="text-xs">
          {stats.medium} Medium
        </Badge>
        <Badge variant="outline" className="text-xs">
          {stats.low} Low
        </Badge>
      </div>
    </div>
  );
}