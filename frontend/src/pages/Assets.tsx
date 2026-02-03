import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Loading } from '../components/ui/Loading';
import { EmptyState } from '../components/ui/EmptyState';
import { assetApi, accountApi, formatMoney } from '../utils/api';

interface Asset {
  id: number;
  name: string;
  type: string;
  amount: number;
  currency: string;
  account_id?: number;
  account?: {
    id: number;
    name: string;
  };
}

interface Account {
  id: number;
  name: string;
  type: string;
}

const assetTypeLabels: Record<string, string> = {
  cash: '现金',
  stock: '股票',
  fund: '基金',
  bond: '债券',
  option: '期权',
  crypto: '加密货币',
  real_estate: '房产',
  other: '其他',
};

const assetTypeIcons: Record<string, string> = {
  cash: '💵',
  stock: '📈',
  fund: '📊',
  bond: '📋',
  option: '📉',
  crypto: '₿',
  real_estate: '🏠',
  other: '📦',
};

export const Assets: React.FC = () => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showAccountForm, setShowAccountForm] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'cash',
    amount: '',
    currency: 'CNY',
    account_id: '',
  });
  const [accountFormData, setAccountFormData] = useState({
    name: '',
    type: 'bank',
    institution: '',
  });

  const fetchData = async () => {
    try {
      const [assetsRes, accountsRes] = await Promise.all([
        assetApi.getAll(),
        accountApi.getAll(),
      ]);
      setAssets(assetsRes.data.data || []);
      setAccounts(accountsRes.data.data || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data: any = {
        ...formData,
        amount: parseFloat(formData.amount),
      };
      if (formData.account_id) {
        data.account_id = parseInt(formData.account_id);
      }

      if (editingAsset) {
        await assetApi.update(editingAsset.id, data);
      } else {
        await assetApi.create(data);
      }

      setShowForm(false);
      setEditingAsset(null);
      setFormData({ name: '', type: 'cash', amount: '', currency: 'CNY', account_id: '' });
      fetchData();
    } catch (error) {
      console.error('Failed to save asset:', error);
      alert('保存失败，请重试');
    }
  };

  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        ...accountFormData,
        institution: accountFormData.institution || undefined,
      };
      await accountApi.create(data);
      setShowAccountForm(false);
      setAccountFormData({ name: '', type: 'bank', institution: '' });
      fetchData();
    } catch (error) {
      console.error('Failed to create account:', error);
      alert('创建账户失败');
    }
  };

  const handleEdit = (asset: Asset) => {
    setEditingAsset(asset);
    setFormData({
      name: asset.name,
      type: asset.type,
      amount: asset.amount.toString(),
      currency: asset.currency,
      account_id: asset.account_id?.toString() || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这个资产吗？')) return;
    try {
      await assetApi.delete(id);
      fetchData();
    } catch (error) {
      console.error('Failed to delete asset:', error);
      alert('删除失败');
    }
  };

  const totalAssets = assets.reduce((sum, asset) => sum + asset.amount, 0);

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
          <h1 className="text-2xl font-bold text-white mt-2">资产管理</h1>
        </div>
        <Button onClick={() => {
          setEditingAsset(null);
          setFormData({ name: '', type: 'cash', amount: '', currency: 'CNY', account_id: '' });
          setShowForm(true);
        }}>
          + 添加资产
        </Button>
      </div>

      {/* 总资产卡片 */}
      <Card>
        <div className="text-[#999999] text-sm mb-1">总资产</div>
        <div className="text-3xl font-bold text-white">
          {formatMoney(totalAssets)}
        </div>
        <div className="text-sm text-[#999999] mt-2">
          共 {assets.length} 个资产项目
        </div>
      </Card>

      {/* 添加/编辑表单 */}
      {showForm && (
        <Card>
          <h2 className="text-lg font-semibold text-white mb-4">
            {editingAsset ? '编辑资产' : '添加资产'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-[#999999] mb-1">资产名称</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:border-white focus:outline-none"
                placeholder="例如：招商银行储蓄"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-[#999999] mb-1">资产类型</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:border-white focus:outline-none"
                >
                  {Object.entries(assetTypeLabels).map(([key, label]) => (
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
              <label className="block text-sm text-[#999999] mb-1">金额</label>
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
            <div>
              <div className="flex items-center justify-between">
                <label className="block text-sm text-[#999999] mb-1">所属账户</label>
                <button
                  type="button"
                  onClick={() => setShowAccountForm(true)}
                  className="text-xs text-[#3B82F6] hover:text-blue-400"
                >
                  + 新建账户
                </button>
              </div>
              <select
                value={formData.account_id}
                onChange={(e) => setFormData({ ...formData, account_id: e.target.value })}
                className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:border-white focus:outline-none"
              >
                <option value="">不关联账户</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>{account.name}</option>
                ))}
              </select>
            </div>
            <div className="flex space-x-3 pt-2">
              <Button type="submit" variant="primary" className="flex-1">
                {editingAsset ? '保存' : '添加'}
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

      {/* 新建账户表单 */}
      {showAccountForm && (
        <Card className="bg-[#0D0D0D]">
          <h3 className="text-md font-semibold text-white mb-3">新建账户</h3>
          <form onSubmit={handleAccountSubmit} className="space-y-3">
            <input
              type="text"
              value={accountFormData.name}
              onChange={(e) => setAccountFormData({ ...accountFormData, name: e.target.value })}
              className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:border-white focus:outline-none"
              placeholder="账户名称"
              required
            />
            <div className="flex space-x-2">
              <Button type="submit" variant="primary" className="flex-1 text-sm">
                创建
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setShowAccountForm(false)}
                className="flex-1 text-sm"
              >
                取消
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* 资产列表 */}
      {assets.length === 0 ? (
        <EmptyState
          title="暂无资产"
          description="点击上方按钮添加你的第一个资产"
        />
      ) : (
        <div className="space-y-3">
          {assets.map((asset) => (
            <Card key={asset.id} className="hover:border-[#3A3A3A] transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{assetTypeIcons[asset.type] || '📦'}</span>
                  <div>
                    <div className="text-white font-medium">{asset.name}</div>
                    <div className="text-sm text-[#999999]">
                      {assetTypeLabels[asset.type]} · {asset.currency}
                      {asset.account && ` · ${asset.account.name}`}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-white font-semibold">
                    {formatMoney(asset.amount, asset.currency)}
                  </div>
                  <div className="flex space-x-2 mt-1">
                    <button
                      onClick={() => handleEdit(asset)}
                      className="text-sm text-[#999999] hover:text-white"
                    >
                      编辑
                    </button>
                    <button
                      onClick={() => handleDelete(asset.id)}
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
