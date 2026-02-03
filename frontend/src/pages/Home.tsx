import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { StatisticCard } from '../components/ui/Card';
import { TrendLineChart } from '../components/ui/Chart';
import { Loading } from '../components/ui/Loading';
import { useAuth } from '../contexts/AuthContext';
import { assetApi, liabilityApi, formatMoney } from '../utils/api';

interface NetWorthData {
  total_assets: number;
  total_liabilities: number;
  net_worth: number;
  asset_change: number;
  liability_change: number;
  net_worth_change: number;
  currency: string;
}

interface HistoryPoint {
  date: string;
  net_worth: number;
}

export const Home: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<NetWorthData | null>(null);
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 获取资产和负债数据
        const [assetsRes, liabilitiesRes] = await Promise.all([
          assetApi.getAll(),
          liabilityApi.getAll(),
        ]);

        const assets = assetsRes.data.data || [];
        const liabilities = liabilitiesRes.data.data || [];

        const totalAssets = assets.reduce((sum: number, a: any) => sum + a.amount, 0);
        const totalLiabilities = liabilities.reduce((sum: number, l: any) => sum + l.amount, 0);
        const netWorth = totalAssets - totalLiabilities;

        setData({
          total_assets: totalAssets,
          total_liabilities: totalLiabilities,
          net_worth: netWorth,
          asset_change: 0,
          liability_change: 0,
          net_worth_change: 0,
          currency: 'CNY',
        });

        // 生成简单的历史数据（从创建时间推断）
        const sortedAssets = [...assets].sort((a: any, b: any) => 
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
        
        const historyPoints: HistoryPoint[] = [];
        if (sortedAssets.length > 0) {
          // 生成过去6个月的模拟历史数据
          const now = new Date();
          for (let i = 5; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthAssets = sortedAssets
              .filter((a: any) => new Date(a.created_at) <= date)
              .reduce((sum: number, a: any) => sum + a.amount, 0);
            historyPoints.push({
              date: date.toISOString().slice(0, 7),
              net_worth: monthAssets - totalLiabilities,
            });
          }
        } else {
          // 如果没有资产，显示当前值
          historyPoints.push({
            date: new Date().toISOString().slice(0, 7),
            net_worth: netWorth,
          });
        }
        
        setHistory(historyPoints);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return <Loading text="加载中..." />;
  }

  const chartData = history.map((item) => ({
    label: item.date.slice(5), // 显示 MM
    value: item.net_worth,
  }));

  return (
    <div className="p-4 space-y-6">
      {/* 欢迎语 */}
      <div>
        <h1 className="text-2xl font-bold text-white">你好，{user?.username}</h1>
        <p className="text-[#999999]">今天是 {new Date().toLocaleDateString('zh-CN')}</p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 gap-4">
        <StatisticCard
          title="总资产"
          value={formatMoney(data?.total_assets || 0, data?.currency)}
          change={data?.asset_change}
        />
        <StatisticCard
          title="净资产"
          value={formatMoney(data?.net_worth || 0, data?.currency)}
          change={data?.net_worth_change}
        />
        <StatisticCard
          title="总收益"
          value="¥0.00"
        />
        <StatisticCard
          title="总负债"
          value={formatMoney(data?.total_liabilities || 0, data?.currency)}
        />
      </div>

      {/* 趋势图 */}
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">净资产趋势</h2>
          <div className="flex space-x-2">
            {['全部', '1年', '6月', '3月', '1月'].map((period) => (
              <button
                key={period}
                className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                  period === '全部'
                    ? 'bg-white text-black'
                    : 'text-[#999999] hover:bg-[#2A2A2A]'
                }`}
              >
                {period}
              </button>
            ))}
          </div>
        </div>
        {chartData.length > 1 ? (
          <TrendLineChart data={chartData} height={250} />
        ) : (
          <div className="h-[250px] flex items-center justify-center text-[#999999]">
            数据不足，添加更多资产以查看趋势
          </div>
        )}
      </div>

      {/* 快速操作 */}
      <div className="grid grid-cols-2 gap-4">
        <Link
          to="/assets"
          className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-4 hover:border-[#3A3A3A] transition-colors"
        >
          <div className="text-2xl mb-2">💰</div>
          <div className="text-white font-medium">管理资产</div>
          <div className="text-sm text-[#999999]">添加或编辑资产</div>
        </Link>
        <Link
          to="/liabilities"
          className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-4 hover:border-[#3A3A3A] transition-colors"
        >
          <div className="text-2xl mb-2">💳</div>
          <div className="text-white font-medium">管理负债</div>
          <div className="text-sm text-[#999999]">添加或编辑负债</div>
        </Link>
        <Link
          to="/accounts"
          className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-4 hover:border-[#3A3A3A] transition-colors"
        >
          <div className="text-2xl mb-2">🏦</div>
          <div className="text-white font-medium">管理账户</div>
          <div className="text-sm text-[#999999]">添加或编辑账户</div>
        </Link>
        <Link
          to="/allocation"
          className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-4 hover:border-[#3A3A3A] transition-colors"
        >
          <div className="text-2xl mb-2">📊</div>
          <div className="text-white font-medium">资产配置</div>
          <div className="text-sm text-[#999999]">查看资产分布</div>
        </Link>
      </div>
    </div>
  );
};
