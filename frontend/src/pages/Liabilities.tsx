import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Loading } from '../components/ui/Loading';
import { EmptyState } from '../components/ui/EmptyState';
import { liabilityApi, formatMoney } from '../utils/api';

interface Liability {
  id: number;
  name: string;
  type: string;
  amount: number;
  currency: string;
  interest_rate?: number;
  due_date?: number;
  credit_limit?: number;
  created_at: string;
}

const liabilityTypeLabels: Record<string, string> = {
  credit_card: '信用卡',
  loan: '贷款',
  mortgage: '房贷',
  other: '其他',
};

const liabilityTypeIcons: Record<string, string> = {
  credit_card: '💳',
  loan: '💸',
  mortgage: '🏠',
  other: '📄',
};

export const Liabilities: React.FC = () => {
  const [liabilities, setLiabilities] = useState<Liability[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingLiability, setEditingLiability] = useState<Liability | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'credit_card',
    amount: '',
    currency: 'CNY',
    interest_rate: '',
    due_date: '',
    credit_limit: '',
  });

  const fetchLiabilities = async () => {
    try {
      const response = await liabilityApi.getAll();
      setLiabilities(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch liabilities:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiabilities();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data: any = {
        name: formData.name,
        type: formData.type,
        amount: parseFloat(formData.amount),
        currency: formData.currency,
      };

      if (formData.interest_rate) {
        data.interest_rate = parseFloat(formData.interest_rate);
      }
      if (formData.due_date) {
        data.due_date = parseInt(formData.due_date);
      }
      if (formData.credit_limit) {
        data.credit_limit = parseFloat(formData.credit_limit);
      }

      if (editingLiability) {
        await liabilityApi.update(editingLiability.id, data);
      } else {
        await liabilityApi.create(data);
      }

      setShowForm(false);
      setEditingLiability(null);
      setFormData({
        name: '',
        type: 'credit_card',
        amount: '',
        currency: 'CNY',
        interest_rate: '',
        due_date: '',
        credit_limit: '',
      });
      fetchLiabilities();
    } catch (error) {
      console.error('Failed to save liability:', error);
      alert('保存失败，请重试');
    }
  };

  const handleEdit = (liability: Liability) => {
    setEditingLiability(liability);
    setFormData({
      name: liability.name,
      type: liability.type,
      amount: liability.amount.toString(),
      currency: liability.currency,
      interest_rate: liability.interest_rate?.toString() || '',
      due_date: liability.due_date?.toString() || '',
      credit_limit: liability.credit_limit?.toString() || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这个负债吗？')) return;
    try {
      await liabilityApi.delete(id);
      fetchLiabilities();
    } catch (error) {
      console.error('Failed to delete liability:', error);
      alert('删除失败');
    }
  };

  const totalLiabilities = liabilities.reduce((sum, liability) => sum + liability.amount, 0);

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
          <h1 className="text-2xl font-bold text-white mt-2">负债管理</h1>
        </div>
        <Button onClick={() => {
          setEditingLiability(null);
          setFormData({
            name: '',
            type: 'credit_card',
            amount: '',
            currency: 'CNY',
            interest_rate: '',
            due_date: '',
            credit_limit: '',
          });
          setShowForm(true);
        }}>
          + 添加负债
        </Button>
      </div>

      {/* 总负债卡片 */}
      <Card>
        <div className="text-[#999999] text-sm mb-1">总负债</div>
        <div className="text-3xl font-bold text-[#EF4444]">
          {formatMoney(totalLiabilities)}
        </div>
        <div className="text-sm text-[#999999] mt-2">
          共 {liabilities.length} 个负债项目
        </div>
      </Card>

      {/* 添加/编辑表单 */}
      {showForm && (
        <Card>
          <h2 className="text-lg font-semibold text-white mb-4">
            {editingLiability ? '编辑负债' : '添加负债'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-[#999999] mb-1">负债名称</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:border-white focus:outline-none"
                placeholder="例如：招商银行信用卡"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-[#999999] mb-1">负债类型</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:border-white focus:outline-none"
                >
                  {Object.entries(liabilityTypeLabels).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-[#999999] mb-1">币种</label>
                <select
                  value={formData.currency}
                  onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                  className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:border-white focus:outline-none"
                >
                  <option value="CNY">CNY - 人民币</option>
                  <option value="USD">USD - 美元</option>
                  <option value="HKD">HKD - 港币</option>
                  <option value="EUR">EUR - 欧元</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm text-[#999999] mb-1">当前欠款金额</label>
              <input
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:border-white focus:outline-none"
                placeholder="0.00"
                required
              />
            </div>
            {formData.type === 'credit_card' && (
              <div>
                <label className="block text-sm text-[#999999] mb-1">信用额度</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.credit_limit}
                  onChange={(e) => setFormData({ ...formData, credit_limit: e.target.value })}
                  className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:border-white focus:outline-none"
                  placeholder="可选"
                />
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-[#999999] mb-1">年利率 (%)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.interest_rate}
                  onChange={(e) => setFormData({ ...formData, interest_rate: e.target.value })}
                  className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:border-white focus:outline-none"
                  placeholder="可选"
                />
              </div>
              <div>
                <label className="block text-sm text-[#999999] mb-1">每月还款日</label>
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={formData.due_date}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                  className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:border-white focus:outline-none"
                  placeholder="1-31"
                />
              </div>
            </div>
            <div className="flex space-x-3 pt-2">
              <Button type="submit" variant="primary" className="flex-1">
                {editingLiability ? '保存' : '添加'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setShowForm(false)}
                className="flex-1"
              >
                取消
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* 负债列表 */}
      {liabilities.length === 0 ? (
        <EmptyState
          title="暂无负债"
          description="点击上方按钮添加你的第一个负债"
        />
      ) : (
        <div className="space-y-3">
          {liabilities.map((liability) => (
            <Card key={liability.id} className="hover:border-[#3A3A3A] transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{liabilityTypeIcons[liability.type] || '📄'}</span>
                  <div>
                    <div className="text-white font-medium">{liability.name}</div>
                    <div className="text-sm text-[#999999]">
                      {liabilityTypeLabels[liability.type]} · {liability.currency}
                      {liability.due_date && ` · 每月${liability.due_date}日还款`}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[#EF4444] font-semibold">
                    {formatMoney(liability.amount, liability.currency)}
                  </div>
                  {liability.credit_limit && liability.credit_limit > 0 && (
                    <div className="text-xs text-[#999999]">
                      额度: {formatMoney(liability.credit_limit, liability.currency)}
                      {' '}
                      ({((liability.amount / liability.credit_limit) * 100).toFixed(1)}%已用)
                    </div>
                  )}
                  <div className="flex space-x-2 mt-1">
                    <button
                      onClick={() => handleEdit(liability)}
                      className="text-sm text-[#999999] hover:text-white"
                    >
                      编辑
                    </button>
                    <button
                      onClick={() => handleDelete(liability.id)}
                      className="text-sm text-[#EF4444] hover:text-red-400"
                    >
                      删除
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
