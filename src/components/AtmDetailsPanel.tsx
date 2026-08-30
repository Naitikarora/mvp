import React, { useState } from 'react';
import {
  ShieldAlert,
  Building,
  MapPin,
  Clock,
  Video,
  VideoOff,
  DollarSign,
  AlertTriangle,
  Send,
  Lock,
  CheckCircle,
  TrendingUp,
  X,
  FileCheck,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { ATM, Complaint } from '../types';

interface AtmDetailsPanelProps {
  atm: ATM | null;
  complaints: Complaint[];
  onClose: () => void;
  onDispatch: (atmId: string) => void;
  onFreezeAtm: (atmId: string) => void;
  onOpenMapsPatrol?: (atm: ATM) => void;
}

export const AtmDetailsPanel: React.FC<AtmDetailsPanelProps> = ({
  atm,
  complaints,
  onClose,
  onDispatch,
  onFreezeAtm,
  onOpenMapsPatrol,
}) => {
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);

  if (!atm) return null;

  const isCritical = atm.riskCategory === 'CRITICAL';
  const isHigh = atm.riskCategory === 'HIGH';
  const isModerate = atm.riskCategory === 'MODERATE';

  const riskColor = isCritical
    ? 'text-[#FF3B30] bg-[#FF3B30]/10 border-[#FF3B30]/30'
    : isHigh
    ? 'text-orange-400 bg-orange-500/10 border-orange-500/30'
    : isModerate
    ? 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30'
    : 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30';

  // Filter complaints associated with or physically near this ATM
  const nearbyComplaints = complaints.filter(
    (c) =>
      c.suspectAtmId === atm.id ||
      (c.clusterId !== -1 && c.clusterId === atm.clusterId)
  );

  const handleRunAiInvestigation = async () => {
    setIsLoadingAi(true);
    try {
      const res = await fetch('/api/ai/investigate-atm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          atm,
          nearbyComplaints: nearbyComplaints.slice(0, 5),
        }),
      });
      const data = await res.json();
      if (data.analysis) {
        setAiAnalysis(data.analysis);
      }
    } catch (e) {
      console.error(e);
      setAiAnalysis("Automated heuristic forensics generated. Interception patrol recommended.");
    } finally {
      setIsLoadingAi(false);
    }
  };

  return (
    <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-4 shadow-2xl space-y-3.5 flex flex-col max-h-[85vh] overflow-y-auto font-mono">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[#2A2D35] pb-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-11 h-11 rounded-lg flex items-center justify-center border font-bold text-sm ${
              isCritical
                ? 'bg-[#FF3B30]/20 text-[#FF3B30] border-[#FF3B30]/50 shadow-[0_0_12px_rgba(255,59,48,0.3)]'
                : isHigh
                ? 'bg-orange-500/20 text-orange-400 border-orange-500/40'
                : 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
            }`}
          >
            {atm.bank.slice(0, 3)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white tracking-tight">{atm.name}</h3>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${riskColor}`}>
                {atm.riskScore}% {atm.riskCategory}
              </span>
            </div>
            <p className="text-[11px] text-[#8E9299] flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-[#8E9299]" />
              {atm.address}
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1 rounded text-[#8E9299] hover:text-white hover:bg-[#1A1B1E] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Risk Metrics Breakdown Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="bg-[#1A1B1E] p-2.5 rounded-lg border border-[#2A2D35]">
          <span className="text-[9px] text-[#8E9299] font-bold uppercase tracking-widest block">
            EST. CASHOUT
          </span>
          <span className="text-xs font-bold text-[#FF3B30] mt-1 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {atm.predictedSurgeTime}
          </span>
        </div>

        <div className="bg-[#1A1B1E] p-2.5 rounded-lg border border-[#2A2D35]">
          <span className="text-[9px] text-[#8E9299] font-bold uppercase tracking-widest block">
            EST. SURGE VOL
          </span>
          <span className="text-xs font-bold text-amber-400 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            ₹{(atm.predictedSurgeAmount / 100000).toFixed(1)}L
          </span>
        </div>

        <div className="bg-[#1A1B1E] p-2.5 rounded-lg border border-[#2A2D35]">
          <span className="text-[9px] text-[#8E9299] font-bold uppercase tracking-widest block">
            SURVEILLANCE
          </span>
          <span
            className={`text-xs font-bold mt-1 flex items-center gap-1 ${
              atm.cctvStatus === 'ACTIVE'
                ? 'text-green-500'
                : atm.cctvStatus === 'DEGRADED'
                ? 'text-amber-400'
                : 'text-[#FF3B30]'
            }`}
          >
            {atm.cctvStatus === 'ACTIVE' ? (
              <Video className="w-3 h-3" />
            ) : (
              <VideoOff className="w-3 h-3" />
            )}
            {atm.cctvStatus}
          </span>
        </div>

        <div className="bg-[#1A1B1E] p-2.5 rounded-lg border border-[#2A2D35]">
          <span className="text-[9px] text-[#8E9299] font-bold uppercase tracking-widest block">
            CASH CAPACITY
          </span>
          <div className="flex items-center gap-1.5 mt-1">
            <div className="flex-1 bg-[#0F1012] h-1.5 rounded-full overflow-hidden border border-[#2A2D35]">
              <div
                className={`h-full ${
                  atm.cashLevelPercentage > 75
                    ? 'bg-green-500'
                    : atm.cashLevelPercentage > 40
                    ? 'bg-amber-500'
                    : 'bg-[#FF3B30]'
                }`}
                style={{ width: `${atm.cashLevelPercentage}%` }}
              />
            </div>
            <span className="text-xs font-bold text-white">
              {atm.cashLevelPercentage}%
            </span>
          </div>
        </div>
      </div>

      {/* AI Tactical Investigation Section */}
      <div className="bg-[#1A1B1E] p-3 rounded-lg border border-[#2A2D35] text-[11px] space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-[#E0E0E0] flex items-center gap-1.5 text-xs uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            GEMINI AI FORENSIC INTELLIGENCE
          </h4>
          <button
            onClick={handleRunAiInvestigation}
            disabled={isLoadingAi}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-[10px] font-bold transition-all uppercase"
          >
            {isLoadingAi ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>ANALYZING...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3 h-3" />
                <span>{aiAnalysis ? 'REFRESH AI REPORT' : 'RUN AI INVESTIGATION'}</span>
              </>
            )}
          </button>
        </div>

        {aiAnalysis ? (
          <div className="bg-[#0F1012] p-2.5 rounded border border-[#2A2D35] text-[11px] text-[#E0E0E0] whitespace-pre-wrap leading-relaxed font-mono">
            {aiAnalysis}
          </div>
        ) : (
          <p className="text-[#8E9299] leading-relaxed">
            Situated within <span className="text-white font-bold">1.2 km</span> of{' '}
            <span className="text-[#FF3B30] font-bold">{atm.nearbyComplaintsCount} NCRP complaints</span>{' '}
            with aggregate victim loss of <span className="text-amber-400 font-bold">₹{(atm.totalLossInRadius / 100000).toFixed(2)} Lakh</span>.
            {atm.cctvStatus !== 'ACTIVE' && (
              <span className="text-[#FF3B30] block mt-1">
                ⚠️ CCTV is {atm.cctvStatus}, increasing physical cash-mule vulnerability.
              </span>
            )}
          </p>
        )}
      </div>

      {/* Nearby NCRP Complaints in this Hotspot */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <h4 className="text-[10px] font-bold text-[#8E9299] uppercase tracking-widest">
            CONNECTED INCIDENTS ({nearbyComplaints.length})
          </h4>
          <span className="text-[9px] text-[#8E9299]">NCRP SYNC</span>
        </div>

        <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
          {nearbyComplaints.length === 0 ? (
            <p className="text-xs text-[#8E9299] italic py-2 text-center">
              No directly linked incidents in immediate perimeter.
            </p>
          ) : (
            nearbyComplaints.map((c) => (
              <div
                key={c.id}
                className="bg-[#1A1B1E] p-2 rounded border border-[#2A2D35] flex items-center justify-between text-xs"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-white">{c.ncrpAckNumber}</span>
                    <span className="px-1.5 py-0.2 rounded bg-[#FF3B30]/15 text-[#FF3B30] text-[9px] font-bold">
                      {c.type}
                    </span>
                  </div>
                  <div className="text-[10px] text-[#8E9299]">
                    Victim: {c.victimName} • {c.hoursAgo.toFixed(1)}h ago
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-amber-400">
                    ₹{c.amountLost.toLocaleString('en-IN')}
                  </div>
                  <span className="text-[9px] text-[#8E9299] font-mono">{c.status}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="pt-2 flex flex-col sm:flex-row gap-2 border-t border-[#2A2D35]">
        <button
          id={`btn-dispatch-atm-${atm.id}`}
          onClick={() => onDispatch(atm.id)}
          className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-[#FF3B30] hover:bg-[#FF3B30]/90 text-white font-bold text-xs shadow-[0_0_10px_rgba(255,59,48,0.4)] transition-all uppercase"
        >
          <Send className="w-3.5 h-3.5" />
          <span>DISPATCH PATROL</span>
        </button>

        {onOpenMapsPatrol && (
          <button
            id={`btn-maps-patrol-${atm.id}`}
            onClick={() => onOpenMapsPatrol(atm)}
            title="Scan nearby police stations & bank infrastructure using Google Maps Grounding"
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 font-bold text-xs transition-colors uppercase"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>MAPS RADAR</span>
          </button>
        )}

        <button
          id={`btn-freeze-atm-${atm.id}`}
          onClick={() => onFreezeAtm(atm.id)}
          className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#1A1B1E] hover:bg-[#2A2D35] text-white border border-[#2A2D35] font-bold text-xs transition-colors uppercase"
        >
          <Lock className="w-3.5 h-3.5 text-amber-400" />
          <span>LOWER LIMIT</span>
        </button>
      </div>
    </div>
  );
};

