import type { FC, ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export const Card: FC<CardProps> = ({ children, className = '', onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`
        bg-[#1A1A1A] 
        border border-[#2A2A2A] 
        rounded-xl 
        p-4 
        transition-all 
        duration-200
        ${onClick ? 'cursor-pointer hover:border-[#3A3A3A] hover:bg-[#252525]' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
};

interface StatisticCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export const StatisticCard: FC<StatisticCardProps> = ({
  title,
  value,
  change,
  changeLabel = '较上月',
  prefix = '',
  suffix = '',
  className = '',
}) => {
  const isPositive = change && change > 0;
  const isNegative = change && change < 0;

  return (
    <Card className={`${className}`}>
      <div className="text-[#999999] text-sm mb-1">{title}</div>
      <div className="text-2xl font-bold text-white font-mono">
        {prefix}{value}{suffix}
      </div>
      {change !== undefined && (
        <div className={`text-xs mt-2 ${isPositive ? 'text-profit' : isNegative ? 'text-loss' : 'text-[#999999]'}`}>
          {isPositive ? '+' : ''}{change}% {changeLabel}
        </div>
      )}
    </Card>
  );
};
