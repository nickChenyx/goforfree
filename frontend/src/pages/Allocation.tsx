import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Loading } from '../components/ui/Loading';
import { assetApi, formatMoney } from '../utils/api';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface AssetSummaryItem {
  type: string;
  amount: number;
  percentage: number;
  count: number;
}

interface Asset {
  id: number;
  name: string;
  type: string;
  amount: number;
  currency: string;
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

const assetTypeColors: Record<string, string> = {
  cash: '#FFFFFF',
  stock: '#10B981',
  fund: '#3B82F6',
  bond: '#8B5CF6',
  option: '#F59E0B',
  crypto: '#F97316',
  real_estate: '#EC4899',
  other: '#6B7280',
};

export const Allocation: React.FC = () => {
  const [summary, setSummary] = useState<AssetSummaryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [expandedType, setExpandedType] = useState<string | null>(null);
  const [typeAssets, setTypeAssets] = useState<Asset[]>([]);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      const response = await assetApi.getSummary();
      const data = response.data;
      setSummary(data.by_type || []);
      setTotal(data.total || 0);
      setCount(data.count || 0);
    } catch (error) {
      console.error('Failed to fetch asset summary:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTypeClick = async (type: string) => {
    if (expandedType === type) {
      setExpandedType(null);
      setTypeAssets([]);
      return;
    }

    try {
      const response = await assetApi.getByType(type);
      setTypeAssets(response.data.assets || []);
      setExpandedType(type);
    } catch (error) {
      console.error('Failed to fetch assets by type:', error);
    }
  };

  const getAdvice = () => {
    const stockItem = summary.find(s => s.type === 'stock');
    const cashItem = summary.find(s => s.type === 'cash');
    const stockPercentage = stockItem?.percentage || 0;
    const cashPercentage = cashItem?.percentage || 0;

    if (stockPercentage > 70) {
      return {
        title: '股票占比偏高',
        content: `股票类资产占比 ${stockPercentage.toFixed(1)}%，建议适当降低风险，增加债券或现金类资产配置。`,
        level: 'warning',
      };
    }
    if (cashPercentage > 40) {
      return {
        title: '现金占比较高',
        content: `现金类资产占比 ${cashPercentage.toFixed(1)}%，建议适当投资以获取更高收益，可考虑定投指数基金。`,
        level: 'info',
      };
    }
    if (summary.length <= 2) {
      return {
        title: '资产类型单一',
        content: '当前资产类型较少，建议分散投资，降低集中风险。可考虑增加基金、债券等资产类别。',
        level: 'info',
      };
    }
    return {
      title: '配置合理',
      content: '当前资产配置较为均衡，建议定期审视并再平衡。',
      level: 'success',
    };
  };

  const chartData = summary
    .filter(item => item.amount > 0)
    .map(item => ({
      name: assetTypeLabels[item.type] || item.type,
      value: item.amount,
      type: item.type,
      color: assetTypeColors[item.type] || '#6B7280',
    }));

  if (loading) {
    return <Loading text="加载中..." />;
  }

  const advice = getAdvice();

  return (
    <div className="p-4 space-y-6">
      {/* 头部 */}
      <div>
        <Link to="/" className="text-[#999999] text-sm hover:text-white">
          ← 返回首页
        </Link>
        <h1 className="text-2xl font-bold text-white mt-2">资产配置</h1>
      </div>

      {/* 总资产卡片 + 环形图 */}
      <Card>
        <div className="h-[280px] relative">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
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
                  formatter={(value) => {
                    const numValue = Number(value);
                    const name = chartData.find(d => d.value === numValue)?.name || '';
                    const item = summary.find(s => assetTypeLabels[s.type] === name);
                    const percentage = item?.percentage?.toFixed(1) || '0';
                    return [`${formatMoney(numValue)} (${percentage}%)`, name];
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-[#999999]">
              暂无资产数据
            </div>
          )}
          {/* 中心显示总资产 */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <div className="text-[#999999] text-sm">总资产</div>
            <div className="text-2xl font-bold text-white">{formatMoney(total)}</div>
            <div className="text-xs text-[#999999]">{count} 项资产</div>
          </div>
        </div>
      </Card>

      {/* 资产明细列表 */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-3">资产明细</h2>
        <div className="space-y-3">
          {summary.length === 0 ? (
            <Card>
              <div className="text-center py-8 text-[#999999]">
                <div className="text-4xl mb-2">📊</div>
                <div>暂无资产数据</div>
                <div className="text-sm mt-1">请先添加资产</div>
              </div>
            </Card>
          ) : (
            summary
              .sort((a, b) => b.amount - a.amount)
              .map((item) => (
                <div key={item.type}>
                  <Card
                    className="cursor-pointer hover:border-[#3A3A3A]"
                    onClick={() => handleTypeClick(item.type)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: assetTypeColors[item.type] }}
                        />
                        <span className="text-xl">{assetTypeIcons[item.type]}</span>
                        <div>
                          <div className="text-white font-medium">
                            {assetTypeLabels[item.type]}
                          </div>
                          <div className="text-sm text-[#999999]">
                            {item.count} 个资产
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-white font-semibold">
                          {formatMoney(item.amount)}
                        </div>
                        <div className="text-sm text-[#999999]">
                          {item.percentage.toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  </Card>

                  {/* 展开的资产列表 */}
                  {expandedType === item.type && (
                    <div className="mt-2 ml-4 space-y-2">
                      {typeAssets.length === 0 ? (
                        <div className="text-sm text-[#999999] py-2">加载中...</div>
                      ) : (
                        typeAssets.map((asset) => (
                          <Card key={asset.id} className="bg-[#0D0D0D]">
                            <div className="flex items-center justify-between">
                              <div className="text-white">{asset.name}</div>
                              <div className="text-[#999999]">
                                {formatMoney(asset.amount, asset.currency)}
                              </div>
                            </div>
                          </Card>
                        ))
                      )}
                    </div>
                  )}
                </div>
              ))
          )}
        </div>
      </div>

      {/* 配置建议 */}
      {summary.length > 0 && (
        <Card>
          <div className="flex items-start space-x-3">
            <span className="text-xl">
              {advice.level === 'warning' ? '⚠️' : advice.level === 'success' ? '✅' : '💡'}
            </span>
            <div>
              <div className="text-white font-medium mb-1">{advice.title}</div>
              <div className="text-sm text-[#999999]">{advice.content}</div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
