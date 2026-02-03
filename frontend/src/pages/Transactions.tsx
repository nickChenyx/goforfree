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
}

const categoryLabels: Record<string, string> = {
  // 支出
  food: '餐饮',
  transport: '交通',
  shopping: '购物',
  entertainment: '娱乐',
  housing: '居住',
  medical: '医疗',
  education: '教育',
  // 收入
  salary: '工资',
  bonus: '奖金',
  investment: '投资收益',
  // 通用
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

export const Transactions: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<Summary>({ total_income: 0, total_expense: 0, balance: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');

  const fetchData = async () => {
    try {
      const [transactionsRes, summaryRes] = await Promise.all([
        transactionApi.getAll({ type: filter === 'all' ? undefined : filter }),
        transactionApi.getSummary(),
      ]);
      setTransactions(transactionsRes.data.data || []);
      setSummary(summaryRes.data);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filter]);

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这条记录吗？')) return;
    try {
      await transactionApi.delete(id);
      fetchData();
    } catch (error) {
      alert('删除失败');
    }
  };

  // 按日期分组
  const groupedTransactions = transactions.reduce((groups, transaction) => {
    const date = transaction.date.split('T')[0];
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(transaction);
    return groups;
  }, {} as Record<string, Transaction[]>);

  const formatGroupDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (dateStr === today.toISOString().split('T')[0]) return '今天';
    if (dateStr === yesterday.toISOString().split('T')[0]) return '昨天';
    return date.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' });
  };

  if (loading) {
    return <Loading text="加载中..." />;
  }

  return (
    <div className="p-4 space-y-6">
      {/* 头部 */}
      <div className="flex items-center justify-between">
        <div>
          <Link to="/" className="text-[#999999] text-sm hover:text-white">
            ← 返回首页
          </Link>
          <h1 className="text-2xl font-bold text-white mt-2">账单明细</h1>
        </div>
        <Link to="/transactions/new">
          <Button>+ 记一笔</Button>
        </Link>
      </div>

      {/* 本月收支概览 */}
      <Card>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-[#999999] text-xs mb-1">本月收入</div>
            <div className="text-[#10B981] font-semibold">{formatMoney(summary.total_income)}</div>
          </div>
          <div>
            <div className="text-[#999999] text-xs mb-1">本月支出</div>
            <div className="text-white font-semibold">{formatMoney(summary.total_expense)}</div>
          </div>
          <div>
            <div className="text-[#999999] text-xs mb-1">结余</div>
            <div className="text-white font-semibold">{formatMoney(summary.balance)}</div>
          </div>
        </div>
      </Card>

      {/* 筛选按钮 */}
      <div className="flex space-x-2">
        {(['all', 'expense', 'income'] as const).map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === type
                ? 'bg-white text-black'
                : 'bg-[#1A1A1A] text-[#999999] hover:text-white'
            }`}
          >
            {type === 'all' ? '全部' : type === 'expense' ? '支出' : '收入'}
          </button>
        ))}
      </div>

      {/* 交易列表 */}
      <div className="space-y-6">
        {Object.keys(groupedTransactions).length === 0 ? (
          <Card>
            <div className="text-center py-8 text-[#999999]">
              <div className="text-4xl mb-2">📝</div>
              <div>暂无交易记录</div>
              <div className="text-sm mt-1">点击右上角记一笔</div>
            </div>
          </Card>
        ) : (
          Object.entries(groupedTransactions).map(([date, items]) => (
            <div key={date}>
              <div className="text-sm text-[#999999] mb-2 sticky top-0 bg-[#0D0D0D] py-1">
                {formatGroupDate(date)}
              </div>
              <div className="space-y-2">
                {items.map((transaction) => (
                  <Card key={transaction.id} className="py-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">
                          {categoryIcons[transaction.category] || '📦'}
                        </span>
                        <div>
                          <div className="text-white font-medium">
                            {transaction.description || categoryLabels[transaction.category] || transaction.category}
                          </div>
                          <div className="text-xs text-[#999999]">
                            {categoryLabels[transaction.category] || transaction.category}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div
                          className={`font-semibold ${
                            transaction.type === 'income' ? 'text-[#10B981]' : 'text-white'
                          }`}
                        >
                          {transaction.type === 'income' ? '+' : '-'}
                          {formatMoney(transaction.amount, transaction.currency)}
                        </div>
                        <button
                          onClick={() => handleDelete(transaction.id)}
                          className="text-[#EF4444] text-sm opacity-0 hover:opacity-100 transition-opacity"
                        >
                          删除
                        </button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
