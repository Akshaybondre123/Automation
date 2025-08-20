import React from 'react';
import { MetricValue, BaseComponentProps } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

// Trend Indicator Component - Single Responsibility
interface TrendIndicatorProps {
  value: number;
  showIcon?: boolean;
  showText?: boolean;
  className?: string;
}

function TrendIndicator({ value, showIcon = true, showText = true, className }: TrendIndicatorProps) {
  const isPositive = value > 0;
  const isNeutral = value === 0;
  
  const getVariant = () => {
    if (isNeutral) return 'secondary';
    return isPositive ? 'default' : 'destructive';
  };

  const getIcon = () => {
    if (isNeutral) return Minus;
    return isPositive ? TrendingUp : TrendingDown;
  };

  const Icon = getIcon();

  return (
    <Badge variant={getVariant()} className={cn('text-xs', className)}>
      {showIcon && <Icon className="h-3 w-3 mr-1" />}
      {showText && `${Math.abs(value)}%`}
    </Badge>
  );
}

// Value Formatter Utility - Single Responsibility
export class MetricFormatter {
  static formatCurrency(value: number, compact = false): string {
    if (compact) {
      if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
      if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
      if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`;
    }
    return `₹${value.toLocaleString()}`;
  }

  static formatNumber(value: number, compact = false): string {
    if (compact) {
      if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
      if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toLocaleString();
  }

  static formatPercentage(value: number): string {
    return `${value.toFixed(1)}%`;
  }

  static formatRating(value: number): string {
    return `${value.toFixed(1)}/5`;
  }
}

// Basic Metric Card Component - Open/Closed Principle
interface MetricCardProps extends BaseComponentProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  description?: string;
  trend?: number;
  target?: number;
  progress?: number;
  variant?: 'default' | 'revenue' | 'success' | 'warning';
  compact?: boolean;
}

export function MetricCard({
  title,
  value,
  icon,
  description,
  trend,
  target,
  progress,
  variant = 'default',
  compact = false,
  className,
  children
}: MetricCardProps) {
  const variants = {
    default: 'bg-gradient-to-br from-card to-card/50 border-border',
    revenue: 'bg-gradient-to-br from-blue-50 to-blue-100/50 border-blue-200',
    success: 'bg-gradient-to-br from-green-50 to-green-100/50 border-green-200',
    warning: 'bg-gradient-to-br from-orange-50 to-orange-100/50 border-orange-200'
  };

  return (
    <Card className={cn(
      'shadow-sm hover:shadow-md transition-shadow',
      variants[variant],
      className
    )}>
      <CardHeader className={cn(
        'flex flex-row items-center justify-between space-y-0 pb-2',
        compact && 'pb-1'
      )}>
        <CardTitle className={cn(
          'text-sm font-medium text-card-foreground',
          compact && 'text-xs'
        )}>
          {title}
        </CardTitle>
        {icon && (
          <div className="text-muted-foreground">
            {icon}
          </div>
        )}
      </CardHeader>
      
      <CardContent className={cn(compact && 'pt-0')}>
        <div className={cn(
          'text-2xl font-bold text-card-foreground mb-2',
          compact && 'text-xl mb-1'
        )}>
          {value}
        </div>
        
        {trend !== undefined && (
          <div className="flex items-center gap-2 mb-2">
            <TrendIndicator value={trend} />
            {description && (
              <span className="text-xs text-muted-foreground">
                {description}
              </span>
            )}
          </div>
        )}
        
        {progress !== undefined && (
          <div className="space-y-1">
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-muted-foreground">
              {progress.toFixed(1)}% of target
            </p>
          </div>
        )}
        
        {target !== undefined && typeof value === 'number' && (
          <div className="space-y-1 mt-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Target Progress</span>
              <span className="font-medium text-card-foreground">
                {MetricFormatter.formatPercentage((value / target) * 100)}
              </span>
            </div>
            <Progress value={(value / target) * 100} className="h-2" />
          </div>
        )}
        
        {children}
      </CardContent>
    </Card>
  );
}

// Revenue Metric Card - Liskov Substitution Principle
interface RevenueMetricCardProps extends Omit<MetricCardProps, 'value' | 'variant'> {
  metric: MetricValue;
  compact?: boolean;
}

export function RevenueMetricCard({ 
  metric, 
  compact = false, 
  ...props 
}: RevenueMetricCardProps) {
  const formattedValue = MetricFormatter.formatCurrency(metric.current, compact);
  const progress = metric.target 
    ? (metric.current / metric.target) * 100 
    : undefined;

  return (
    <MetricCard
      {...props}
      value={formattedValue}
      trend={metric.change}
      target={metric.target}
      progress={progress}
      variant="revenue"
      compact={compact}
    />
  );
}

// Performance Metric Card - Liskov Substitution Principle
interface PerformanceMetricCardProps extends Omit<MetricCardProps, 'value' | 'variant'> {
  metric: MetricValue;
  unit?: 'number' | 'percentage' | 'rating';
  compact?: boolean;
}

export function PerformanceMetricCard({ 
  metric, 
  unit = 'number',
  compact = false, 
  ...props 
}: PerformanceMetricCardProps) {
  const formatValue = (value: number) => {
    switch (unit) {
      case 'percentage':
        return MetricFormatter.formatPercentage(value);
      case 'rating':
        return MetricFormatter.formatRating(value);
      default:
        return MetricFormatter.formatNumber(value, compact);
    }
  };

  const formattedValue = formatValue(metric.current);
  const progress = metric.target 
    ? (metric.current / metric.target) * 100 
    : undefined;

  return (
    <MetricCard
      {...props}
      value={formattedValue}
      trend={metric.change}
      target={metric.target}
      progress={progress}
      variant="success"
      compact={compact}
    />
  );
}

// Metrics Grid Component - Open/Closed Principle
interface MetricsGridProps extends BaseComponentProps {
  columns?: 1 | 2 | 3 | 4;
  gap?: 'sm' | 'md' | 'lg';
  responsive?: boolean;
}

export function MetricsGrid({ 
  columns = 3, 
  gap = 'md',
  responsive = true,
  className, 
  children 
}: MetricsGridProps) {
  const gridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4'
  };

  const gaps = {
    sm: 'gap-3',
    md: 'gap-6',
    lg: 'gap-8'
  };

  const responsiveClasses = responsive ? {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
  } : gridCols;

  return (
    <div className={cn(
      'grid',
      responsiveClasses[columns],
      gaps[gap],
      className
    )}>
      {children}
    </div>
  );
}

// Metric Comparison Component
interface MetricComparisonProps {
  title: string;
  current: MetricValue;
  previous: MetricValue;
  label?: string;
  className?: string;
}

export function MetricComparison({ 
  title, 
  current, 
  previous, 
  label = "vs previous period",
  className 
}: MetricComparisonProps) {
  const change = ((current.current - previous.current) / previous.current) * 100;
  
  return (
    <div className={cn('p-4 bg-muted/50 rounded-lg', className)}>
      <h4 className="text-sm font-medium text-muted-foreground mb-2">{title}</h4>
      <div className="flex items-center justify-between">
        <div>
          <div className="text-lg font-semibold text-card-foreground">
            {MetricFormatter.formatNumber(current.current)}
          </div>
          <div className="text-xs text-muted-foreground">Current</div>
        </div>
        <div className="text-center">
          <TrendIndicator value={change} />
          <div className="text-xs text-muted-foreground mt-1">{label}</div>
        </div>
        <div className="text-right">
          <div className="text-lg font-semibold text-muted-foreground">
            {MetricFormatter.formatNumber(previous.current)}
          </div>
          <div className="text-xs text-muted-foreground">Previous</div>
        </div>
      </div>
    </div>
  );
}

// Metric Summary Row Component
interface MetricSummaryRowProps {
  metrics: Array<{
    label: string;
    value: number;
    format?: 'currency' | 'number' | 'percentage';
    trend?: number;
  }>;
  className?: string;
}

export function MetricSummaryRow({ metrics, className }: MetricSummaryRowProps) {
  return (
    <div className={cn('flex items-center justify-between p-4 bg-muted/30 rounded-lg', className)}>
      {metrics.map((metric, index) => (
        <div key={index} className="text-center">
          <div className="text-sm font-medium text-card-foreground">
            {metric.format === 'currency' 
              ? MetricFormatter.formatCurrency(metric.value, true)
              : metric.format === 'percentage'
              ? MetricFormatter.formatPercentage(metric.value)
              : MetricFormatter.formatNumber(metric.value, true)
            }
          </div>
          <div className="text-xs text-muted-foreground">{metric.label}</div>
          {metric.trend !== undefined && (
            <TrendIndicator value={metric.trend} showText={false} className="mt-1" />
          )}
        </div>
      ))}
    </div>
  );
}