import React, { useState } from 'react';
import {
  FileText,
  Printer,
  Download,
  Shield,
  AlertTriangle,
  Building,
  Clock,
  CheckCircle,
  Copy,
  X,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { ATM, Complaint, ClusterInfo, CityPreset } from '../types';

interface PoliceBriefingModalProps {
  isOpen: boolean;
  onClose: () => void;
  city: CityPreset;
  atms: ATM[];
  complaints: Complaint[];
  clusters: ClusterInfo[];
}

export const PoliceBriefingModal: React.FC<PoliceBriefingModalProps> = ({
  isOpen,
  onClose,
  city,
  atms,
  complaints,
  clusters,
}) => {
  const [aiBriefing, setAiBriefing] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);

  if (!isOpen) return null;

  const criticalAtms = atms.filter((a) => a.riskScore >= 70);
  const totalLoss = complaints.reduce((sum, c) => sum + c.amountLost, 0);
  const dateStr = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleGenerateAiBriefing = async () => {
    setIsLoadingAi(true);
    try {
      const res = await fetch('/api/ai/generate-tactical-briefing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city,
          atms: criticalAtms,
          totalLoss,
          clusterCount: clusters.length,
        }),
      });
      const data = await res.json();
      if (data.briefing) {
        setAiBriefing(data.briefing);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 font-mono">
      <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-5 max-w-3xl w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Header Actions */}
        <div className="flex items-center justify-between border-b border-[#2A2D35] pb-3">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#FF3B30]" />
            <span className="font-bold text-white text-xs uppercase tracking-wide">
              CASH TRACE • TACTICAL POLICE INTELLIGENCE BRIEFING
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleGenerateAiBriefing}
              disabled={isLoadingAi}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold border border-amber-500/40 transition-colors uppercase"
            >
              {isLoadingAi ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>SYNTHESIZING...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{aiBriefing ? 'REFRESH AI DIRECTIVE' : 'GENERATE AI DIRECTIVE'}</span>
                </>
              )}
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1A1B1E] hover:bg-[#2A2D35] text-white text-xs font-bold border border-[#2A2D35] transition-colors uppercase"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Dossier</span>
            </button>
            <button
              onClick={onClose}
              className="text-[#8E9299] hover:text-white font-bold p-1 rounded hover:bg-[#1A1B1E]"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Printable Formal Document Layout */}
        <div className="bg-[#0F1012] p-5 rounded-xl border border-[#2A2D35] space-y-5 text-xs text-[#E0E0E0]">
          {/* Document Header */}
          <div className="text-center border-b border-[#2A2D35] pb-3 space-y-1">
            <span className="text-[9px] text-[#FF3B30] font-bold uppercase tracking-widest block">
              CONFIDENTIAL • LAW ENFORCEMENT & CYBER CELL EYES ONLY
            </span>
            <h2 className="text-sm font-bold text-white tracking-wide uppercase">
              TACTICAL CYBERCRIME CASHOUT FORECAST & PATROL DIRECTIVE
            </h2>
            <p className="text-[10px] text-[#8E9299]">
              SMART INDIA HACKATHON 2026 (SIH26184) • AUTOMATED PREDICTIVE DISPATCH
            </p>
            <p className="text-[9px] text-[#8E9299]">
              Jurisdiction: {city.name} | Generated: {dateStr}
            </p>
          </div>

          {/* AI Generated Section or Baseline Assessment */}
          {aiBriefing ? (
            <div className="space-y-2 bg-[#15171C] p-4 rounded-lg border border-[#2A2D35]">
              <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI COMMAND DIRECTIVE (GEMINI 3.7 FLASH)</span>
              </div>
              <div className="text-[11px] text-[#E0E0E0] whitespace-pre-wrap leading-relaxed font-mono">
                {aiBriefing}
              </div>
            </div>
          ) : (
            <>
              {/* Executive Summary */}
              <div className="space-y-1.5">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#FF3B30]">
                  1. EXECUTIVE THREAT ASSESSMENT
                </h4>
                <p className="text-[#8E9299] leading-relaxed text-[11px] font-sans">
                  Based on real-time National Cyber Crime Reporting Portal (NCRP) ingestion and DBSCAN spatial anomaly detection, <strong className="text-white font-mono">{clusters.length} active cybercrime syndicates</strong> have been identified in the {city.name} sector. A cumulative loss of <strong className="text-amber-400 font-mono">₹{(totalLoss / 100000).toFixed(2)} Lakh</strong> across {complaints.length} complaints is actively funneling toward physical cash withdrawal endpoints.
                </p>
              </div>

              {/* High Risk Target ATM Grid */}
              <div className="space-y-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#FF3B30]">
                  2. HIGH-PROBABILITY CASHOUT ATM TARGETS (INTERCEPTION PRIORITY)
                </h4>
                <div className="space-y-2">
                  {criticalAtms.map((atm, i) => (
                    <div
                      key={atm.id}
                      className="bg-[#15171C] p-3 rounded-lg border border-[#2A2D35] flex flex-col sm:flex-row justify-between gap-2 text-[11px]"
                    >
                      <div>
                        <div className="font-bold text-white flex items-center gap-2">
                          <span>[{i + 1}] {atm.bank} ATM — {atm.name}</span>
                          <span className="text-[#FF3B30] font-bold">({atm.riskScore}% RISK)</span>
                        </div>
                        <p className="text-[10px] text-[#8E9299] font-sans">{atm.address}</p>
                        <p className="text-[10px] text-amber-400 mt-1">
                          Surge: {atm.predictedSurgeTime} • Volume: ₹{(atm.predictedSurgeAmount / 100000).toFixed(2)}L
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[9px] px-2 py-0.5 rounded bg-[#FF3B30]/20 text-[#FF3B30] border border-[#FF3B30]/30 font-bold">
                          CCTV: {atm.cctvStatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tactical Action Orders */}
              <div className="space-y-1.5">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#FF3B30]">
                  3. DIRECTED FIELD PATROL & INTERCEPTION ORDERS
                </h4>
                <ul className="list-disc list-inside space-y-1 text-[#8E9299] text-[11px] font-sans">
                  <li>
                    <strong className="text-white font-mono">Beat Patrol Stationing:</strong> Deploy PCR Vans and plainclothes cyber personnel to target ATMs during the critical 01:00 – 04:30 AM nocturnal withdrawal surge window.
                  </li>
                  <li>
                    <strong className="text-white font-mono">ATM CCTV Audits:</strong> Direct local station house officers (SHOs) to inspect degraded/offline CCTV cameras at high-risk kiosks immediately.
                  </li>
                  <li>
                    <strong className="text-white font-mono">Bank Coordination:</strong> Transmit automated advisories to lead bank nodal officers (SBI, HDFC, ICICI) to dynamically throttle unverified cardless cash-outs and enforce multi-factor OTP over ₹20,000 in flagged cluster zones.
                  </li>
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
