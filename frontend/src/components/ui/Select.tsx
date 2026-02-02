import React, { forwardRef } from 'react';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: SelectOption[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, helperText, options, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-[#999999] mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            className={`
              w-full
              bg-[#1A1A1A]
              border
              ${error ? 'border-loss' : 'border-[#2A2A2A]'}
              rounded-lg
              py-2.5
              px-4
              pr-10
              text-white
              appearance-none
              focus:outline-none
              focus:border-[#4A4A4A]
              focus:ring-1
              focus:ring-[#4A4A4A]
              transition-colors
              disabled:opacity-50
              disabled:cursor-not-allowed
              ${className}
            `}
            {...props}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {/* 下拉箭头 */}
          <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-[#999999]">
            <svg
              className="h-4 w-4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
        {error && (
          <p className="mt-1.5 text-sm text-loss">{error}</p>
        )}
        {helperText && !error && (
          <p className="mt-1.5 text-sm text-[#666666]">{helperText}</p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
