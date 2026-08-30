import React, { useState } from 'react';
import {
  ShieldAlert,
  Radio,
  Send,
  CheckCircle,
  Clock,
  Car,
  MapPin,
  Flame,
  AlertTriangle,
  Building,
  UserCheck,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ATM, PatrolUnit, Complaint } from '../types';

interface DispatchConsoleProps {
  atms: ATM[];
  patrols: PatrolUnit[];
  complaints: Complaint[];
  onDispatchPatrolToAtm: (patrolId: string, atmId: string) => void;
  onSelectAtm: (atm: ATM) => void;
}

export const DispatchConsole: React.FC<DispatchConsoleProps> = ({
  atms,
  patrols,
  complaints,
  onDispatchPatrolToAtm,
  onSelectAtm,
}) => {
  const [selectedAtmForDispatch, setSelectedAtmForDispatch] = useState<ATM | null>(null);
  const [selectedPatrolUnit, setSelectedPatrolUnit] = useState<string>(patrols[0]?.id || '');
  const [dispatchSuccessMessage, setDispatchSuccessMessage] = useState<string | null>(null);

  const highRiskAtms = atms
    .filter((a) => a.riskScore >= 50)
    .sort((a, b) => b.riskScore - a.riskScore);

  const handleConfirmDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAtmForDispatch || !selectedPatrolUnit) return;

    onDispatchPatrolToAtm(selectedPatrolUnit, selectedAtmForDispatch.id);
    
    const assignedPatrol = patrols.find((p) => p.id === selectedPatrolUnit);
    setDispatchSuccessMessage(
      `🚨 Unit ${assignedPatrol?.callSign || selectedPatrolUnit} dispatched to ${selectedAtmForDispatch.name} (ETA: ${assignedPatrol?.etaMinutes || 4} mins)!`
    );

    // Fire confetti for successful response deployment
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
      });
    } catch {
      // ignore
    }

    setTimeout(() => {
      setSelectedAtmForDispatch(null);
      setDispatchSuccessMessage(null);
    }, 3500);
  };

  return (
    <div className="space-y-4 font-mono">
      {/* Top Banner */}
      <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-4 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-[#FF3B30]/20 border border-[#FF3B30]/40 flex items-center justify-center text-[#FF3B30]">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white uppercase tracking-wide">
                POLICE COMMAND & TACTICAL RESPONSE CENTER
              </h3>
              <span className="px-2 py-0.5 rounded bg-[#FF3B30]/20 text-[#FF3B30] text-[9px] font-bold border border-[#FF3B30]/30 tracking-widest">
                LIVE DISPATCH
              </span>
            </div>
            <p className="text-[11px] text-[#8E9299] mt-0.5 font-sans">
              Automated high-risk ATM prioritization for law enforcement beat patrols and interception.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="bg-[#1A1B1E] px-3 py-1.5 rounded-lg border border-[#2A2D35] text-xs">
            <span className="text-[#8E9299] block text-[9px] uppercase font-bold tracking-wider">Available Units</span>
            <span className="text-green-400 font-bold">
              {patrols.filter((p) => p.currentStatus === 'AVAILABLE').length} Active
            </span>
          </div>

          <div className="bg-[#1A1B1E] px-3 py-1.5 rounded-lg border border-[#2A2D35] text-xs">
            <span className="text-[#8E9299] block text-[9px] uppercase font-bold tracking-wider">Critical Targets</span>
            <span className="text-[#FF3B30] font-bold">
              {atms.filter((a) => a.riskScore >= 75).length} High Priority
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left 2 Cols: High-Risk Alert Queue */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-white flex items-center gap-2 uppercase tracking-wide">
              <Flame className="w-3.5 h-3.5 text-[#FF3B30]" />
              Prioritized ATM Cashout Interception Queue ({highRiskAtms.length})
            </h4>
            <span className="text-[10px] text-[#8E9299]">SORTED BY ML RISK SCORE</span>
          </div>

          <div className="space-y-2.5">
            {highRiskAtms.length === 0 ? (
              <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-8 text-center text-[#8E9299]">
                <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
                <p className="font-bold text-sm text-white">No Active High-Risk ATM Zones</p>
                <p className="text-xs text-[#8E9299] mt-1 font-sans">
                  All monitored bank terminals are currently operating below alert threshold.
                </p>
              </div>
            ) : (
              highRiskAtms.map((atm) => {
                const isCritical = atm.riskScore >= 75;
                const assignedPatrol = patrols.find((p) => p.assignedAtmId === atm.id);

                return (
                  <div
                    key={atm.id}
                    className={`bg-[#15171C] border rounded-xl p-3.5 shadow-lg transition-all ${
                      isCritical
                        ? 'border-[#FF3B30]/40 bg-gradient-to-r from-[#FF3B30]/10 to-[#15171C]'
                        : 'border-[#2A2D35]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                            isCritical
                              ? 'bg-[#FF3B30] text-white shadow-[0_0_10px_rgba(255,59,48,0.4)]'
                              : 'bg-amber-600/30 text-amber-300 border border-amber-500/40'
                          }`}
                        >
                          {atm.bank.slice(0, 3)}
                        </div>

                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h5 className="font-bold text-white text-xs">{atm.name}</h5>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                isCritical
                                  ? 'bg-[#FF3B30]/20 text-[#FF3B30] border border-[#FF3B30]/40'
                                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              }`}
                            >
                              {atm.riskScore}% {atm.riskCategory}
                            </span>
                            {atm.cctvStatus === 'OFFLINE' && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#FF3B30]/30 text-[#FF3B30] border border-[#FF3B30]/50">
                                ⚠️ CCTV OFFLINE
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#8E9299] mt-0.5 font-sans">{atm.address}</p>

                          <div className="flex items-center gap-2.5 mt-2 text-[10px] text-[#8E9299] flex-wrap font-mono">
                            <span className="flex items-center gap-1 text-[#FF3B30]">
                              <Clock className="w-3 h-3 text-[#FF3B30]" />
                              SURGE: {atm.predictedSurgeTime}
                            </span>
                            <span>•</span>
                            <span className="text-amber-300">
                              VOL: ₹{(atm.predictedSurgeAmount / 100000).toFixed(2)}L
                            </span>
                            <span>•</span>
                            <span className="text-slate-300">
                              {atm.nearbyComplaintsCount} COMPLAINTS
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Action Button */}
                      <div className="flex sm:flex-col items-center gap-2 shrink-0">
                        {assignedPatrol ? (
                          <div className="px-3 py-1.5 rounded-lg bg-sky-500/20 text-sky-300 border border-sky-500/40 text-xs font-bold flex items-center gap-1.5">
                            <Car className="w-3.5 h-3.5" />
                            <span>{assignedPatrol.callSign} ASSIGNED</span>
                          </div>
                        ) : (
                          <button
                            id={`btn-dispatch-queue-${atm.id}`}
                            onClick={() => setSelectedAtmForDispatch(atm)}
                            className="w-full sm:w-auto px-3.5 py-1.5 rounded-lg bg-[#FF3B30] hover:bg-[#FF3B30]/90 text-white font-bold text-xs shadow-[0_0_10px_rgba(255,59,48,0.4)] flex items-center justify-center gap-1.5 transition-all uppercase"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>DISPATCH UNIT</span>
                          </button>
                        )}

                        <button
                          onClick={() => onSelectAtm(atm)}
                          className="text-[10px] text-[#8E9299] hover:text-white hover:underline uppercase font-bold"
                        >
                          DIAGNOSTICS →
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right 1 Col: Active Fleet & Live NCRP Reports */}
        <div className="space-y-4">
          {/* Patrol Fleet Status */}
          <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-4 shadow-xl space-y-3">
            <h4 className="text-xs font-bold text-white flex items-center gap-2 uppercase tracking-wide">
              <Car className="w-3.5 h-3.5 text-cyan-400" />
              Police & Cyber Fleet ({patrols.length})
            </h4>

            <div className="space-y-2">
              {patrols.map((unit) => {
                const isAvailable = unit.currentStatus === 'AVAILABLE';
                return (
                  <div
                    key={unit.id}
                    className="bg-[#1A1B1E] p-2.5 rounded-lg border border-[#2A2D35] text-xs space-y-0.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{unit.callSign}</span>
                      <span
                        className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase ${
                          isAvailable
                            ? 'bg-green-500/20 text-green-400 border border-green-500/40'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        }`}
                      >
                        {unit.currentStatus}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#8E9299] flex items-center gap-1">
                      <UserCheck className="w-3 h-3 text-[#8E9299]" />
                      {unit.officerInCharge} ({unit.vehicleType})
                    </p>
                    <p className="text-[9px] text-[#8E9299]">
                      ETA to Next Sector: {unit.etaMinutes} mins
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live NCRP Incoming Feeds */}
          <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-white flex items-center gap-2 uppercase tracking-wide">
                <Radio className="w-3.5 h-3.5 text-green-500 animate-pulse" />
                Live NCRP Feed
              </h4>
              <span className="text-[9px] text-green-400 font-bold uppercase tracking-wider">
                SYNCING
              </span>
            </div>

            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
              {complaints.slice(0, 5).map((c) => (
                <div
                  key={c.id}
                  className="bg-[#1A1B1E] p-2 rounded border border-[#2A2D35] text-xs space-y-0.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#E0E0E0] text-[11px]">{c.ncrpAckNumber}</span>
                    <span className="font-bold text-amber-400 text-[11px]">
                      ₹{c.amountLost.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-[#8E9299]">
                    <span>
                      {c.type} • {c.victimName}
                    </span>
                    <span>{c.hoursAgo.toFixed(1)}h ago</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Dispatch Modal */}
      {selectedAtmForDispatch && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-5 max-w-md w-full shadow-2xl space-y-4 font-mono">
            <div className="flex items-center justify-between border-b border-[#2A2D35] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[#FF3B30]/20 border border-[#FF3B30]/40 text-[#FF3B30]">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm uppercase">Authorize Patrol Dispatch</h4>
                  <p className="text-[11px] text-[#8E9299] font-sans">{selectedAtmForDispatch.name}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedAtmForDispatch(null)}
                className="text-[#8E9299] hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            {dispatchSuccessMessage ? (
              <div className="p-3.5 rounded-lg bg-green-500/20 border border-green-500/40 text-green-300 text-xs font-bold text-center animate-bounce">
                {dispatchSuccessMessage}
              </div>
            ) : (
              <form onSubmit={handleConfirmDispatch} className="space-y-3.5 text-xs">
                <div className="bg-[#1A1B1E] p-3 rounded-lg border border-[#2A2D35] space-y-1.5 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-[#8E9299]">Target:</span>
                    <span className="font-bold text-white">
                      {selectedAtmForDispatch.bank} ({selectedAtmForDispatch.name})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8E9299]">Risk Score:</span>
                    <span className="font-bold text-[#FF3B30]">
                      {selectedAtmForDispatch.riskScore}% {selectedAtmForDispatch.riskCategory}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8E9299]">Predicted Window:</span>
                    <span className="font-bold text-amber-400">
                      {selectedAtmForDispatch.predictedSurgeTime}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-[#8E9299] font-bold text-[10px] uppercase tracking-wider mb-1">
                    Select Response Patrol Unit
                  </label>
                  <select
                    aria-label="Select Assigned Patrol Unit"
                    value={selectedPatrolUnit}
                    onChange={(e) => setSelectedPatrolUnit(e.target.value)}
                    className="w-full bg-[#1A1B1E] border border-[#2A2D35] rounded-lg px-3 py-2 text-white text-xs focus:border-[#FF3B30] focus:outline-none font-mono"
                  >
                    {patrols.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.callSign} — {p.officerInCharge} ({p.currentStatus}, ETA ~{p.etaMinutes}m)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedAtmForDispatch(null)}
                    className="px-3 py-1.5 rounded-lg bg-[#1A1B1E] hover:bg-[#2A2D35] text-[#8E9299] hover:text-white font-bold text-xs uppercase transition-colors border border-[#2A2D35]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-lg bg-[#FF3B30] hover:bg-[#FF3B30]/90 text-white font-bold text-xs shadow-[0_0_10px_rgba(255,59,48,0.4)] transition-all uppercase"
                  >
                    Transmit Order
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
