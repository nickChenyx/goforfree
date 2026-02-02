import type { FC, ReactNode } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

// 折线图组件
interface LineChartData {
  label: string;
  value: number;
}

interface LineChartProps {
  data: LineChartData[];
  height?: number;
  color?: string;
}

export const TrendLineChart: FC<LineChartProps> = ({
  data,
  height = 300,
  color = '#FFFFFF',
}) => {
  const formatValue = (value: number) => {
    if (value >= 10000) {
      return `¥${(value / 10000).toFixed(1)}万`;
    }
    return `¥${value}`;
  };

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" vertical={false} />
        <XAxis
          dataKey="label"
          stroke="#666666"
          tick={{ fill: '#666666', fontSize: 12 }}
          axisLine={{ stroke: '#2A2A2A' }}
          tickLine={false}
        />
        <YAxis
          stroke="#666666"
          tick={{ fill: '#666666', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={formatValue}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1A1A1A',
            border: '1px solid #2A2A2A',
            borderRadius: '8px',
            color: '#FFFFFF',
          }}
          formatter={(value) => [formatValue(Number(value)), '净资产']}
        />
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, stroke: color, strokeWidth: 2, fill: '#0D0D0D' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

// 饼图/环形图组件
interface PieChartData {
  name: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: PieChartData[];
  height?: number;
  innerRadius?: number;
  centerContent?: ReactNode;
}

export const DonutChart: FC<DonutChartProps> = ({
  data,
  height = 250,
  innerRadius = 70,
}) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={innerRadius}
          outerRadius={100}
          paddingAngle={2}
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: '#1A1A1A',
            border: '1px solid #2A2A2A',
            borderRadius: '8px',
            color: '#FFFFFF',
          }}
          formatter={(value, name) => {
            const numValue = Number(value);
            const percentage = ((numValue / total) * 100).toFixed(1);
            return [`¥${numValue.toLocaleString()} (${percentage}%)`, name];
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};

// 进度条组件
interface ProgressBarProps {
  percentage: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  color?: string;
}

export const ProgressBar: FC<ProgressBarProps> = ({
  percentage,
  size = 'md',
  showLabel = true,
  color,
}) => {
  const getColor = () => {
    if (color) return color;
    if (percentage >= 100) return '#EF4444';
    if (percentage >= 80) return '#F59E0B';
    return '#10B981';
  };

  const sizeClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
  };

  return (
    <div className="w-full">
      <div className={`w-full bg-[#2A2A2A] rounded-full ${sizeClasses[size]}`}>
        <div
          className={`${sizeClasses[size]} rounded-full transition-all duration-300`}
          style={{
            width: `${Math.min(percentage, 100)}%`,
            backgroundColor: getColor(),
          }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between mt-1 text-xs text-[#999999]">
          <span>{percentage.toFixed(0)}%</span>
          <span>{percentage >= 100 ? '已超支' : percentage >= 80 ? '即将超支' : '正常'}</span>
        </div>
      )}
    </div>
  );
};
