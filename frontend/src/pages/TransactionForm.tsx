import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { transactionApi } from '../utils/api';

const expenseCategories = [
  { key: 'food', label: '餐饮', icon: '🍔' },
  { key: 'transport', label: '交通', icon: '🚇' },
  { key: 'shopping', label: '购物', icon: '🛒' },
  { key: 'entertainment', label: '娱乐', icon: '🎮' },
  { key: 'housing', label: '居住', icon: '🏠' },
  { key: 'medical', label: '医疗', icon: '🏥' },
  { key: 'education', label: '教育', icon: '📚' },
  { key: 'other', label: '其他', icon: '📦' },
];

const incomeCategories = [
  { key: 'salary', label: '工资', icon: '💼' },
  { key: 'bonus', label: '奖金', icon: '🎁' },
  { key: 'investment', label: '投资收益', icon: '📈' },
  { key: 'other', label: '其他', icon: '📦' },
];

export const TransactionForm: React.FC = () => {
  const navigate = useNavigate();
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [formData, setFormData] = useState({
    category: 'food',
    amount: '',
    currency: 'CNY',
    date: new Date().toISOString().split('T')[0],
    description: '',
  });
  const [loading, setLoading] = useState(false);

  const categories = type === 'expense' ? expenseCategories : incomeCategories;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      alert('请输入有效金额');
      return;
    }

    setLoading(true);
    try {
      await transactionApi.create({
        type,
        category: formData.category,
        amount: parseFloat(formData.amount),
        currency: formData.currency,
        date: formData.date,
        description: formData.description,
      });
      navigate('/transactions');
    } catch (error) {
      console.error('Failed to create transaction:', error);
      alert('保存失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 space-y-6">
      {/* 头部 */}
      <div>
        <Link to="/transactions" className="text-[#999999] text-sm hover:text-white">
          ← 返回账单
        </Link>
        <h1 className="text-2xl font-bold text-white mt-2">记一笔</h1>
      </div>

      {/* 类型切换 */}
      <div className="flex bg-[#1A1A1A] rounded-xl p-1">
        <button
          onClick={() => {
            setType('expense');
            setFormData({ ...formData, category: 'food' });
          }}
          className={`flex-1 py-3 rounded-lg text-center font-medium transition-colors ${
            type === 'expense'
              ? 'bg-[#2A2A2A] text-white'
              : 'text-[#999999] hover:text-white'
          }`}
        >
          支出
        </button>
        <button
          onClick={() => {
            setType('income');
            setFormData({ ...formData, category: 'salary' });
          }}
          className={`flex-1 py-3 rounded-lg text-center font-medium transition-colors ${
            type === 'income'
              ? 'bg-[#2A2A2A] text-[#10B981]'
              : 'text-[#999999] hover:text-white'
          }`}
        >
          收入
        </button>
      </div>

      {/* 表单 */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 金额 */}
        <Card>
          <label className="block text-sm text-[#999999] mb-2">金额</label>
          <div className="flex items-center space-x-2">
            <select
              value={formData.currency}
              onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
              className="bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-3 py-3 text-white focus:border-white focus:outline-none"
            >
              <option value="CNY">¥</option>
              <option value="USD">$</option>
              <option value="HKD">HK$</option>
              <option value="EUR">€</option>
            </select>
            <input
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              className="flex-1 bg-transparent text-3xl font-bold text-white focus:outline-none placeholder-[#666666]"
              placeholder="0.00"
              autoFocus
              required
            />
          </div>
        </Card>

        {/* 分类选择 */}
        <div>
          <label className="block text-sm text-[#999999] mb-3">分类</label>
          <div className="grid grid-cols-4 gap-3">
            {categories.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setFormData({ ...formData, category: cat.key })}
                className={`flex flex-col items-center p-3 rounded-xl transition-colors ${
                  formData.category === cat.key
                    ? 'bg-[#2A2A2A] border-2 border-white'
                    : 'bg-[#1A1A1A] border border-[#2A2A2A]'
                }`}
              >
                <span className="text-2xl mb-1">{cat.icon}</span>
                <span className="text-xs text-white">{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 日期和描述 */}
        <Card className="space-y-4">
          <div>
            <label className="block text-sm text-[#999999] mb-2">日期</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-4 py-3 text-white focus:border-white focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-[#999999] mb-2">备注（可选）</label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-4 py-3 text-white focus:border-white focus:outline-none"
              placeholder="添加备注..."
            />
          </div>
        </Card>

        {/* 提交按钮 */}
        <Button
          type="submit"
          variant="primary"
          className="w-full py-4 text-lg font-medium"
          disabled={loading}
        >
          {loading ? '保存中...' : '保存'}
        </Button>
      </form>
    </div>
  );
};
