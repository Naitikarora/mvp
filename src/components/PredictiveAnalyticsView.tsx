import React from 'react';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  TrendingUp,
  AlertTriangle,
  Clock,
  Shield,
  Activity,
  Zap,
  BarChart3,
  PieChart as PieIcon,
  Cpu,
} from 'lucide-react';
import { ATM, Complaint, ClusterInfo, ForecastPoint } from '../types';

interface PredictiveAnalyticsViewProps {
  forecastData: ForecastPoint[];
  atms: ATM[];
  complaints: Complaint[];
  clusters: ClusterInfo[];
}

export const PredictiveAnalyticsView: React.FC<PredictiveAnalyticsViewProps> = ({
  forecastData,
  atms,
  complaints,
  clusters,
}) => {
  // Aggregate crime types
  const crimeCounts: Record<string, number> = {};
  complaints.forEach((c) => {
    crimeCounts[c.type] = (crimeCounts[c.type] || 0) + 1;
  });

  const crimePieData = Object.entries(crimeCounts).map(([name, value]) => ({
    name,
    value,
  }));

  const CRIME_COLORS = ['#f43f5e', '#ec4899', '#a855f7', '#3b82f6', '#06b6d4', '#f59e0b', '#10b981'];

  // Bank risk distribution
  const bankRisks: Record<string, { count: number; avgRisk: number; totalLoss: number }> = {};
  atms.forEach((atm) => {
    if (!bankRisks[atm.bank]) {
      bankRisks[atm.bank] = { count: 0, avgRisk: 0, totalLoss: 0 };
    }
    bankRisks[atm.bank].count++;
    bankRisks[atm.bank].avgRisk += atm.riskScore;
    bankRisks[atm.bank].totalLoss += atm.totalLossInRadius;
  });

  const bankBarData = Object.entries(bankRisks).map(([bank, data]) => ({
    bank,
    avgRisk: Math.round(data.avgRisk / data.count),
    atmsCount: data.count,
    lossLakh: Number((data.totalLoss / 100000).toFixed(1)),
  }));

  // Identify anomalies
  const anomalyPoints = forecastData.filter((p) => p.isAnomaly);
  const totalFinancialLoss = complaints.reduce((sum, c) => sum + c.amountLost, 0);

  return (
    <div className="space-y-4 font-mono">
      {/* Top Technical KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-4 shadow-lg">
          <div className="flex items-center justify-between text-[#8E9299] text-[10px] font-bold uppercase tracking-widest">
            <span>Cybercrime Loss (48h)</span>
            <TrendingUp className="w-3.5 h-3.5 text-[#FF3B30]" />
          </div>
          <div className="text-2xl font-bold text-white mt-1.5">
            ₹{(totalFinancialLoss / 100000).toFixed(2)} <span className="text-xs text-[#8E9299]">Lakh</span>
          </div>
          <p className="text-[11px] text-[#FF3B30] mt-1 font-sans">{complaints.length} NCRP Complaints Processed</p>
        </div>

        <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-4 shadow-lg">
          <div className="flex items-center justify-between text-[#8E9299] text-[10px] font-bold uppercase tracking-widest">
            <span>DBSCAN Hotspot Clusters</span>
            <Zap className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-400 mt-1.5">
            {clusters.length} <span className="text-xs text-[#8E9299]">Active Zones</span>
          </div>
          <p className="text-[11px] text-[#8E9299] mt-1 font-sans">
            {complaints.filter((c) => c.isHotspot).length} incidents inside active rings
          </p>
        </div>

        <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-4 shadow-lg">
          <div className="flex items-center justify-between text-[#8E9299] text-[10px] font-bold uppercase tracking-widest">
            <span>High-Risk ATM Targets</span>
            <AlertTriangle className="w-3.5 h-3.5 text-[#FF3B30]" />
          </div>
          <div className="text-2xl font-bold text-[#FF3B30] mt-1.5">
            {atms.filter((a) => a.riskScore >= 50).length}{' '}
            <span className="text-xs text-[#8E9299]">/ {atms.length} ATMs</span>
          </div>
          <p className="text-[11px] text-[#FF3B30] mt-1 font-sans">
            {atms.filter((a) => a.riskScore >= 75).length} Critical Priority targets
          </p>
        </div>

        <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-4 shadow-lg">
          <div className="flex items-center justify-between text-[#8E9299] text-[10px] font-bold uppercase tracking-widest">
            <span>Predictive Precision</span>
            <Cpu className="w-3.5 h-3.5 text-green-500" />
          </div>
          <div className="text-2xl font-bold text-green-500 mt-1.5">
            94.8% <span className="text-xs text-[#8E9299]">Confidence</span>
          </div>
          <p className="text-[11px] text-[#8E9299] mt-1 font-sans">Kernel Density + Prophet Temporal Drift</p>
        </div>
      </div>

      {/* Main 24-Hour Time-Series Forecasting Chart */}
      <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-4 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#2A2D35] pb-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2 uppercase tracking-wide">
              <Activity className="w-4 h-4 text-[#FF3B30]" />
              24-Hour Predictive Cash Withdrawal & Anomaly Engine
            </h3>
            <p className="text-[11px] text-[#8E9299] mt-0.5 font-sans">
              Prophet + LSTM Time-Series model with 95% Confidence Bounds & Nocturnal Anomaly Flags
            </p>
          </div>

          {anomalyPoints.length > 0 && (
            <div className="flex items-center gap-2 bg-[#FF3B30]/10 border border-[#FF3B30]/30 px-3 py-1 rounded text-[#FF3B30] text-xs font-bold font-mono animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>
                {anomalyPoints.length} High-Risk Cashout Surge Windows (01:00 - 04:00 AM)
              </span>
            </div>
          )}
        </div>

        {/* Recharts Area Chart */}
        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={forecastData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="predictedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF3B30" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#FF3B30" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="confidenceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2D35" opacity={0.6} />
              <XAxis dataKey="hour" stroke="#8E9299" fontSize={10} fontFamily="monospace" />
              <YAxis stroke="#8E9299" fontSize={10} fontFamily="monospace" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#15171C',
                  borderColor: '#2A2D35',
                  borderRadius: '0.5rem',
                  color: '#E0E0E0',
                  fontSize: '11px',
                  fontFamily: 'monospace',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px', fontFamily: 'monospace' }} />
              
              {/* Upper & Lower Confidence Interval Area */}
              <Area
                type="monotone"
                dataKey="upperConfidence"
                stroke="transparent"
                fill="#22d3ee"
                fillOpacity={0.1}
                name="95% Confidence Band"
              />
              
              {/* Baseline Typical Withdrawals */}
              <Line
                type="monotone"
                dataKey="baselineWithdrawals"
                stroke="#64748b"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                name="Baseline Normal Traffic"
                dot={false}
              />

              {/* Predicted Surge with Crime Correlation */}
              <Area
                type="monotone"
                dataKey="predictedWithdrawals"
                stroke="#FF3B30"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#predictedGrad)"
                name="Predicted Cashout Surge"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-[#1A1B1E] p-2.5 rounded-lg border border-[#2A2D35] flex items-center justify-between text-xs text-[#8E9299]">
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <strong className="text-white">Analytical Insight:</strong> Mule rings historically withdraw cash within 3–8 hours after phishing capture to evade freeze requests.
          </span>
          <span className="font-mono text-[#FF3B30] text-[10px] font-bold">MODEL: PROPHET V1.1.2 + KDE</span>
        </div>
      </div>

      {/* Secondary Charts: Crime Breakdown & Bank Vulnerability */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Crime Type Distribution */}
        <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-4 shadow-xl space-y-3">
          <h3 className="text-xs font-bold text-white flex items-center gap-2 uppercase tracking-wide">
            <PieIcon className="w-4 h-4 text-pink-500" />
            Modus Operandi Distribution (NCRP)
          </h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={crimePieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {crimePieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CRIME_COLORS[index % CRIME_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#15171C',
                    borderColor: '#2A2D35',
                    borderRadius: '0.5rem',
                    color: '#E0E0E0',
                    fontSize: '11px',
                    fontFamily: 'monospace',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bank Vulnerability & Risk Exposure */}
        <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-4 shadow-xl space-y-3">
          <h3 className="text-xs font-bold text-white flex items-center gap-2 uppercase tracking-wide">
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            ATM Bank Entity Risk Exposure Index
          </h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bankBarData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2D35" opacity={0.6} />
                <XAxis dataKey="bank" stroke="#8E9299" fontSize={10} fontFamily="monospace" />
                <YAxis stroke="#8E9299" fontSize={10} fontFamily="monospace" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#15171C',
                    borderColor: '#2A2D35',
                    borderRadius: '0.5rem',
                    color: '#E0E0E0',
                    fontSize: '11px',
                    fontFamily: 'monospace',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace' }} />
                <Bar dataKey="avgRisk" fill="#FF3B30" name="Avg Risk (%)" radius={[3, 3, 0, 0]} />
                <Bar dataKey="lossLakh" fill="#22d3ee" name="Loss (₹ Lakh)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
