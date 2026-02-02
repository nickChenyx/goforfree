import React from 'react';

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  fullScreen?: boolean;
}

export const Loading: React.FC<LoadingProps> = ({
  size = 'md',
  text,
  fullScreen = false,
}) => {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-2',
    lg: 'w-12 h-12 border-3',
  };

  const spinner = (
    <div
      className={`
        ${sizeClasses[size]}
        border-[#2A2A2A]
        border-t-white
        rounded-full
        animate-spin
      `}
    />
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-[#0D0D0D] flex flex-col items-center justify-center z-50">
        {spinner}
        {text && <p className="mt-4 text-[#999999]">{text}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-8">
      {spinner}
      {text && <p className="mt-3 text-sm text-[#999999]">{text}</p>}
    </div>
  );
};

// 骨架屏组件
interface SkeletonProps {
  width?: string;
  height?: string;
  className?: string;
  circle?: boolean;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = '1rem',
  className = '',
  circle = false,
}) => {
  return (
    <div
      className={`
        bg-[#1A1A1A] 
        animate-pulse 
        ${circle ? 'rounded-full' : 'rounded'}
        ${className}
      `}
      style={{ width, height }}
    />
  );
};

// 卡片骨架屏
export const CardSkeleton: React.FC = () => {
  return (
    <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-4">
      <Skeleton width="40%" height="0.875rem" className="mb-2" />
      <Skeleton width="60%" height="1.5rem" />
    </div>
  );
};
