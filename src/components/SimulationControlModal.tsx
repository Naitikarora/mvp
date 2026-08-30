import React from 'react';
import {
  Sliders,
  Zap,
  Sparkles,
  RotateCcw,
  Check,
  AlertOctagon,
  Shield,
  HelpCircle,
} from 'lucide-react';
import { ModelParameters } from '../types';

interface SimulationControlModalProps {
  isOpen: boolean;
  onClose: () => void;
  parameters: ModelParameters;
  onUpdateParameters: (params: ModelParameters) => void;
  onResetParameters: () => void;
  onInjectScenario: (scenario: 'phishing_wave' | 'sim_swap' | 'upi_surge' | 'night_cashout') => void;
}

export const SimulationControlModal: React.FC<SimulationControlModalProps> = ({
  isOpen,
  onClose,
  parameters,
  onUpdateParameters,
  onResetParameters,
  onInjectScenario,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-5 max-w-xl w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto font-mono">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2A2D35] pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#FF3B30]/20 border border-[#FF3B30]/40 text-[#FF3B30]">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm uppercase">
                ENGINE & ANOMALY LOGIC TUNING
              </h3>
              <p className="text-[11px] text-[#8E9299] font-sans">
                Adjust DBSCAN spatial clustering, temporal decay function & risk multipliers (SIH26184)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#8E9299] hover:text-white font-bold p-1 rounded hover:bg-[#1A1B1E]"
          >
            ✕
          </button>
        </div>

        {/* Quick Attack Simulator Scenarios */}
        <div className="space-y-2">
          <span className="text-[10px] font-bold text-[#8E9299] uppercase tracking-wider block">
            QUICK CYBERCRIME SURGE SCENARIOS
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              onClick={() => {
                onInjectScenario('phishing_wave');
                onClose();
              }}
              className="p-2.5 rounded-lg bg-[#1A1B1E] hover:bg-[#1A1B1E] border border-[#2A2D35] hover:border-[#FF3B30] text-left transition-all group"
            >
              <div className="font-bold text-xs text-white group-hover:text-[#FF3B30] flex items-center gap-1.5 uppercase">
                <Zap className="w-3.5 h-3.5 text-[#FF3B30]" />
                <span>Phishing Surge</span>
              </div>
              <p className="text-[10px] text-[#8E9299] mt-0.5 font-sans">
                Injects 5 clustered victim complaints (₹14.2 Lakh total loss)
              </p>
            </button>

            <button
              onClick={() => {
                onInjectScenario('upi_surge');
                onClose();
              }}
              className="p-2.5 rounded-lg bg-[#1A1B1E] hover:bg-[#1A1B1E] border border-[#2A2D35] hover:border-amber-500 text-left transition-all group"
            >
              <div className="font-bold text-xs text-white group-hover:text-amber-400 flex items-center gap-1.5 uppercase">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>UPI QR Wave</span>
              </div>
              <p className="text-[10px] text-[#8E9299] mt-0.5 font-sans">
                Injects 4 fast-paced UPI frauds near high-traffic retail sector
              </p>
            </button>

            <button
              onClick={() => {
                onInjectScenario('sim_swap');
                onClose();
              }}
              className="p-2.5 rounded-lg bg-[#1A1B1E] hover:bg-[#1A1B1E] border border-[#2A2D35] hover:border-purple-500 text-left transition-all group"
            >
              <div className="font-bold text-xs text-white group-hover:text-purple-400 flex items-center gap-1.5 uppercase">
                <Zap className="w-3.5 h-3.5 text-purple-400" />
                <span>SIM Swap Heist</span>
              </div>
              <p className="text-[10px] text-[#8E9299] mt-0.5 font-sans">
                High-value corporate victim SIM clone (₹8.5 Lakh single loss)
              </p>
            </button>

            <button
              onClick={() => {
                onInjectScenario('night_cashout');
                onClose();
              }}
              className="p-2.5 rounded-lg bg-[#1A1B1E] hover:bg-[#1A1B1E] border border-[#2A2D35] hover:border-cyan-400 text-left transition-all group"
            >
              <div className="font-bold text-xs text-white group-hover:text-cyan-400 flex items-center gap-1.5 uppercase">
                <Zap className="w-3.5 h-3.5 text-cyan-400" />
                <span>Nocturnal Surge</span>
              </div>
              <p className="text-[10px] text-[#8E9299] mt-0.5 font-sans">
                Forces 02:00 AM multi-ATM simultaneous withdrawal alerts
              </p>
            </button>
          </div>
        </div>

        {/* Algorithm Parameters Sliders */}
        <div className="space-y-3.5 pt-2 border-t border-[#2A2D35]">
          <span className="text-[10px] font-bold text-[#8E9299] uppercase tracking-wider block">
            MATHEMATICAL MODEL WEIGHTS
          </span>

          {/* DBSCAN Eps */}
          <div>
            <div className="flex justify-between text-xs font-bold text-white mb-1">
              <span className="text-[#8E9299]">DBSCAN Radius (ε)</span>
              <span className="text-[#FF3B30]">{parameters.dbscanEps * 1000} meters</span>
            </div>
            <input
              type="range"
              min="0.3"
              max="2.0"
              step="0.1"
              value={parameters.dbscanEps}
              onChange={(e) =>
                onUpdateParameters({ ...parameters, dbscanEps: parseFloat(e.target.value) })
              }
              className="w-full accent-[#FF3B30] cursor-pointer"
            />
          </div>

          {/* DBSCAN Min Samples */}
          <div>
            <div className="flex justify-between text-xs font-bold text-white mb-1">
              <span className="text-[#8E9299]">DBSCAN Min Samples</span>
              <span className="text-[#FF3B30]">{parameters.dbscanMinSamples} complaints</span>
            </div>
            <input
              type="range"
              min="2"
              max="6"
              step="1"
              value={parameters.dbscanMinSamples}
              onChange={(e) =>
                onUpdateParameters({ ...parameters, dbscanMinSamples: parseInt(e.target.value) })
              }
              className="w-full accent-[#FF3B30] cursor-pointer"
            />
          </div>

          {/* Time Decay Half Life */}
          <div>
            <div className="flex justify-between text-xs font-bold text-white mb-1">
              <span className="text-[#8E9299]">Temporal Decay Half-Life (τ)</span>
              <span className="text-amber-400">
                {parameters.timeDecayHalfLifeHours} hours
              </span>
            </div>
            <input
              type="range"
              min="4"
              max="48"
              step="2"
              value={parameters.timeDecayHalfLifeHours}
              onChange={(e) =>
                onUpdateParameters({
                  ...parameters,
                  timeDecayHalfLifeHours: parseInt(e.target.value),
                })
              }
              className="w-full accent-amber-500 cursor-pointer"
            />
            <p className="text-[10px] text-[#8E9299] mt-0.5 font-sans">
              Controls rate at which older complaints lose weight on current ATM risk.
            </p>
          </div>

          {/* Risk Buffer Radius around ATM */}
          <div>
            <div className="flex justify-between text-xs font-bold text-white mb-1">
              <span className="text-[#8E9299]">ATM Spatial Buffer</span>
              <span className="text-cyan-400">{parameters.riskRadiusKm} km</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="3.0"
              step="0.1"
              value={parameters.riskRadiusKm}
              onChange={(e) =>
                onUpdateParameters({
                  ...parameters,
                  riskRadiusKm: parseFloat(e.target.value),
                })
              }
              className="w-full accent-cyan-500 cursor-pointer"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-[#2A2D35]">
          <button
            onClick={onResetParameters}
            className="flex items-center gap-1.5 text-xs text-[#8E9299] hover:text-white px-3 py-1.5 rounded hover:bg-[#1A1B1E] uppercase font-bold transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#FF3B30] hover:bg-[#FF3B30]/90 text-white font-bold text-xs shadow-[0_0_10px_rgba(255,59,48,0.4)] transition-all uppercase"
          >
            Apply & Recalculate
          </button>
        </div>
      </div>
    </div>
  );
};
