// 用户相关类型
export interface User {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
}

// 资产相关类型
export type AssetType = 'cash' | 'stock' | 'fund' | 'bond' | 'option' | 'crypto' | 'real_estate' | 'other';

export interface Asset {
  id: number;
  user_id: number;
  name: string;
  type: AssetType;
  amount: number;
  currency: string;
  account_id?: number;
  created_at: string;
  updated_at: string;
}

export interface AssetInput {
  name: string;
  type: AssetType;
  amount: number;
  currency: string;
  account_id?: number;
}

// 负债相关类型
export type LiabilityType = 'credit_card' | 'loan' | 'mortgage' | 'other';

export interface Liability {
  id: number;
  user_id: number;
  name: string;
  type: LiabilityType;
  amount: number;
  currency: string;
  interest_rate?: number;
  due_date?: number;
  credit_limit?: number;
  created_at: string;
  updated_at: string;
}

// 净资产相关类型
export interface NetWorthResponse {
  total_assets: number;
  total_liabilities: number;
  net_worth: number;
  asset_change: number;
  liability_change: number;
  net_worth_change: number;
  currency: string;
}

export interface NetWorthHistory {
  id: number;
  date: string;
  total_assets: number;
  total_liabilities: number;
  net_worth: number;
}

export interface DashboardData {
  total_assets: number;
  total_liabilities: number;
  net_worth: number;
  asset_change: number;
  liability_change: number;
  net_worth_change: number;
  currency: string;
  recent_history: NetWorthHistory[];
}

// 通用响应类型
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
}
