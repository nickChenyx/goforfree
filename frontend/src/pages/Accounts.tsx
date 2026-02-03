import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Loading } from '../components/ui/Loading';
import { accountApi, formatMoney } from '../utils/api';

interface Account {
  id: number;
  name: string;
  type: string;
  institution?: string;
  asset_count: number;
  total_amount: number;
}

const accountTypeLabels: Record<string, string> = {
  bank: '银行卡',
  brokerage: '证券账户',
  fund: '基金账户',
  crypto: '数字资产',
  other: '其他',
};

const accountTypeIcons: Record<string, string> = {
  bank: '🏦',
  brokerage: '📈',
  fund: '📊',
  crypto: '₿',
  other: '📁',
};

export const Accounts: React.FC = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'bank',
    institution: '',
  });

  const fetchAccounts = async () => {
    try {
      const response = await accountApi.getAll();
      setAccounts(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch accounts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        institution: formData.institution || undefined,
      };

      if (editingAccount) {
        await accountApi.update(editingAccount.id, data);
      } else {
        await accountApi.create(data);
      }

      setShowForm(false);
      setEditingAccount(null);
      setFormData({ name: '', type: 'bank', institution: '' });
      fetchAccounts();
    } catch (error) {
      console.error('Failed to save account:', error);
      alert('保存失败，请重试');
    }
  };

  const handleEdit = (account: Account) => {
    setEditingAccount(account);
    setFormData({
      name: account.name,
      type: account.type,
      institution: account.institution || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这个账户吗？')) return;
    try {
      await accountApi.delete(id);
      fetchAccounts();
    } catch (error: any) {
      alert(error.response?.data?.error || '删除失败');
    }
  };

  const totalAssets = accounts.reduce((sum, acc) => sum + acc.total_amount, 0);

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
          <h1 className="text-2xl font-bold text-white mt-2">账户管理</h1>
        </div>
        <Button onClick={() => {
          setEditingAccount(null);
          setFormData({ name: '', type: 'bank', institution: '' });
          setShowForm(true);
        }}>
          + 添加账户
        </Button>
      </div>

      {/* 总资产卡片 */}
      <Card>
        <div className="text-[#999999] text-sm mb-1">账户总资产</div>
        <div className="text-3xl font-bold text-white">
          {formatMoney(totalAssets)}
        </div>
        <div className="text-sm text-[#999999] mt-2">
          共 {accounts.length} 个账户
        </div>
      </Card>

      {/* 添加/编辑表单 */}
      {showForm && (
        <Card>
          <h2 className="text-lg font-semibold text-white mb-4">
            {editingAccount ? '编辑账户' : '添加账户'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-[#999999] mb-1">账户名称</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:border-white focus:outline-none"
                placeholder="例如：招商银行"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-[#999999] mb-1">账户类型</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:border-white focus:outline-none"
              >
                {Object.entries(accountTypeLabels).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-[#999999] mb-1">金融机构（可选）</label>
              <input
                type="text"
                value={formData.institution}
                onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:border-white focus:outline-none"
                placeholder="例如：招商银行"
              />
            </div>
            <div className="flex space-x-3 pt-2">
              <Button type="submit" variant="primary" className="flex-1">
                {editingAccount ? '保存' : '添加'}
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

      {/* 账户列表 */}
      <div className="space-y-3">
        {accounts.length === 0 ? (
          <Card>
            <div className="text-center py-8 text-[#999999]">
              <div className="text-4xl mb-2">🏦</div>
              <div>暂无账户</div>
              <div className="text-sm mt-1">点击上方按钮添加账户</div>
            </div>
          </Card>
        ) : (
          accounts.map((account) => (
            <Card key={account.id} className="hover:border-[#3A3A3A] transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{accountTypeIcons[account.type] || '📁'}</span>
                  <div>
                    <div className="text-white font-medium">{account.name}</div>
                    <div className="text-sm text-[#999999]">
                      {accountTypeLabels[account.type]}
                      {account.institution && ` · ${account.institution}`}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-white font-semibold">
                    {formatMoney(account.total_amount)}
                  </div>
                  <div className="text-xs text-[#999999]">
                    {account.asset_count} 个资产
                  </div>
                  <div className="flex space-x-2 mt-1">
                    <button
                      onClick={() => handleEdit(account)}
                      className="text-sm text-[#999999] hover:text-white"
                    >
                      编辑
                    </button>
                    <button
                      onClick={() => handleDelete(account.id)}
                      className="text-sm text-[#EF4444] hover:text-red-400"
                    >
                      删除
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
