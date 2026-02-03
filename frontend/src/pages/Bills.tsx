import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Loading } from '../components/ui/Loading';
import { transactionApi, formatMoney } from '../utils/api';

interface Transaction {
  id: number;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  currency: string;
  date: string;
  description: string;
}

interface Summary {
  total_income: number;
  total_expense: number;
  balance: number;
  expense_by_category: { category: string; amount: number }[];
}

const categoryLabels: Record<string, string> = {
  food: '餐饮',
  transport: '交通',
  shopping: '购物',
  entertainment: '娱乐',
  housing: '居住',
  medical: '医疗',
  education: '教育',
  salary: '工资',
  bonus: '奖金',
  investment: '投资收益',
  other: '其他',
};

const categoryIcons: Record<string, string> = {
  food: '🍔',
  transport: '🚇',
  shopping: '🛒',
  entertainment: '🎮',
  housing: '🏠',
  medical: '🏥',
  education: '📚',
  salary: '💼',
  bonus: '🎁',
  investment: '📈',
  other: '📦',
};

export const Bills: React.FC = () => {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryRes, transactionsRes] = await Promise.all([
          transactionApi.getSummary(),
          transactionApi.getAll({ page_size: 5 }),
        ]);
        setSummary(summaryRes.data);
        setRecentTransactions(transactionsRes.data.data || []);
      } catch (error) {
        console.error('Failed to fetch bills data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // 计算支出占比
  const maxExpense = summary?.expense_by_category?.reduce(
    (max, item) => Math.max(max, item.amount),
    0
  ) || 1;

  if (loading) {
    return <Loading text="加载中..." />;
  }

  return (
    <div className="p-4 space-y-6">
      {/* 头部 */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">账单管理</h1>
        <Link to="/transactions/new">
          <Button>+ 记一笔</Button>
        </Link>
      </div>

      {/* 本月收支概览 */}
      <Card>
        <div className="text-[#999999] text-sm mb-4">本月收支</div>
        <div className="flex justify-between items-end mb-4">
          <div>
            <div className="text-[#999999] text-xs mb-1">收入</div>
            <div className="text-[#10B981] text-xl font-semibold">
              {formatMoney(summary?.total_income || 0)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[#999999] text-xs mb-1">支出</div>
            <div className="text-white text-xl font-semibold">
              {formatMoney(summary?.total_expense || 0)}
            </div>
          </div>
        </div>
        <div className="pt-4 border-t border-[#2A2A2A]">
          <div className="flex justify-between items-center">
            <span className="text-[#999999] text-sm">结余</span>
            <span className={`font-semibold ${(summary?.balance || 0) >= 0 ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
              {formatMoney(summary?.balance || 0)}
            </span>
          </div>
        </div>
      </Card>

      {/* 支出分类占比 */}
      {summary?.expense_by_category && summary.expense_by_category.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-white font-medium">支出分类</h2>
            <Link to="/transactions" className="text-sm text-[#999999] hover:text-white">
              查看全部 →
            </Link>
          </div>
          <Card className="space-y-3">
            {summary.expense_by_category
              .sort((a, b) => b.amount - a.amount)
              .slice(0, 5)
              .map((item) => (
                <div key={item.category} className="flex items-center space-x-3">
                  <span className="text-lg">{categoryIcons[item.category] || '📦'}</span>
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-white">{categoryLabels[item.category] || item.category}</span>
                      <span className="text-[#999999]">{formatMoney(item.amount)}</span>
                    </div>
                    <div className="h-2 bg-[#2A2A2A] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-white rounded-full transition-all"
                        style={{ width: `${(item.amount / maxExpense) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
          </Card>
        </div>
      )}

      {/* 最近交易 */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-white font-medium">最近交易</h2>
          <Link to="/transactions" className="text-sm text-[#999999] hover:text-white">
            查看全部 →
          </Link>
        </div>
        <div className="space-y-2">
          {recentTransactions.length === 0 ? (
            <Card>
              <div className="text-center py-6 text-[#999999]">
                <div className="text-3xl mb-2">📝</div>
                <div className="text-sm">暂无交易记录</div>
              </div>
            </Card>
          ) : (
            recentTransactions.map((transaction) => (
              <Card key={transaction.id} className="py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-xl">{categoryIcons[transaction.category] || '📦'}</span>
                    <div>
                      <div className="text-white text-sm">
                        {transaction.description || categoryLabels[transaction.category] || transaction.category}
                      </div>
                      <div className="text-xs text-[#999999]">
                        {transaction.date.split('T')[0]}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`font-medium ${
                      transaction.type === 'income' ? 'text-[#10B981]' : 'text-white'
                    }`}
                  >
                    {transaction.type === 'income' ? '+' : '-'}
                    {formatMoney(transaction.amount, transaction.currency)}
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* 快速记账入口 */}
      <div className="grid grid-cols-3 gap-3">
        <Link
          to="/transactions/new"
          className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-4 text-center hover:border-[#3A3A3A] transition-colors"
        >
          <div className="text-2xl mb-1">💸</div>
          <div className="text-white text-sm">支出</div>
        </Link>
        <Link
          to="/transactions/new"
          className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-4 text-center hover:border-[#3A3A3A] transition-colors"
        >
          <div className="text-2xl mb-1">💰</div>
          <div className="text-white text-sm">收入</div>
        </Link>
        <Link
          to="/transactions"
          className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-4 text-center hover:border-[#3A3A3A] transition-colors"
        >
          <div className="text-2xl mb-1">📋</div>
          <div className="text-white text-sm">明细</div>
        </Link>
      </div>
    </div>
  );
};
