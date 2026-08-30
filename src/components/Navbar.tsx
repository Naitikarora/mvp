import React from 'react';
import {
  ShieldAlert,
  Activity,
  Zap,
  Sliders,
  FileText,
  Radio,
  MapPin,
  Flame,
  AlertTriangle,
  RotateCcw,
  Server,
  Globe,
  Navigation,
} from 'lucide-react';
import { CityPreset } from '../types';

interface NavbarProps {
  currentCity: CityPreset;
  cities: CityPreset[];
  onSelectCity: (city: CityPreset) => void;
  onOpenParams: () => void;
  onOpenBriefing: () => void;
  onOpenSearchThreats: () => void;
  onOpenMapsPatrol: () => void;
  onSimulateSurge: () => void;
  onResetData: () => void;
  criticalCount: number;
  totalComplaints: number;
  activeView: 'map' | 'analytics' | 'mule_graph' | 'dispatch';
  onChangeView: (view: 'map' | 'analytics' | 'mule_graph' | 'dispatch') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentCity,
  cities,
  onSelectCity,
  onOpenParams,
  onOpenBriefing,
  onOpenSearchThreats,
  onOpenMapsPatrol,
  onSimulateSurge,
  onResetData,
  criticalCount,
  totalComplaints,
  activeView,
  onChangeView,
}) => {
  return (
    <header className="bg-[#15171C] border border-[#2A2D35] px-4 md:px-6 py-3 rounded-xl shadow-lg transition-all flex flex-col gap-3">
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* Left: Brand Identity */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#FF3B30] rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(255,59,48,0.35)] shrink-0">
              <ShieldAlert className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-bold tracking-tight text-white leading-tight flex items-center gap-2">
                CASH TRACE <span className="text-[#FF3B30] text-sm md:text-base font-mono font-extrabold">MVP</span>
              </h1>
              <p className="text-[10px] text-[#8E9299] uppercase tracking-widest font-semibold">
                Predictive Cybercrime Analytics Engine (SIH26184)
              </p>
            </div>
          </div>

          {/* Quick Critical Badge on Mobile */}
          {criticalCount > 0 && (
            <div className="flex lg:hidden items-center gap-1.5 px-2 py-1 rounded bg-[#FF3B30]/10 border border-[#FF3B30]/30 text-[#FF3B30] text-[10px] font-mono font-bold">
              <Flame className="w-3 h-3 text-[#FF3B30] animate-bounce" />
              <span>{criticalCount} CRITICAL</span>
            </div>
          )}
        </div>

        {/* Center: View Switcher Tabs */}
        <div className="flex items-center bg-[#0F1012] p-1 rounded-lg border border-[#2A2D35] overflow-x-auto">
          <button
            id="tab-map-view"
            onClick={() => onChangeView('map')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono tracking-tight transition-all whitespace-nowrap ${
              activeView === 'map'
                ? 'bg-[#FF3B30] text-white font-bold shadow-[0_0_10px_rgba(255,59,48,0.4)]'
                : 'text-[#8E9299] hover:text-white hover:bg-[#1A1B1E]'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>TACTICAL MAP</span>
          </button>

          <button
            id="tab-analytics-view"
            onClick={() => onChangeView('analytics')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono tracking-tight transition-all whitespace-nowrap ${
              activeView === 'analytics'
                ? 'bg-[#FF3B30] text-white font-bold shadow-[0_0_10px_rgba(255,59,48,0.4)]'
                : 'text-[#8E9299] hover:text-white hover:bg-[#1A1B1E]'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>FORECAST ENGINE</span>
          </button>

          <button
            id="tab-mule-graph"
            onClick={() => onChangeView('mule_graph')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono tracking-tight transition-all whitespace-nowrap ${
              activeView === 'mule_graph'
                ? 'bg-[#FF3B30] text-white font-bold shadow-[0_0_10px_rgba(255,59,48,0.4)]'
                : 'text-[#8E9299] hover:text-white hover:bg-[#1A1B1E]'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>MULE GRAPH (NEO4J)</span>
          </button>

          <button
            id="tab-dispatch-view"
            onClick={() => onChangeView('dispatch')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono tracking-tight transition-all whitespace-nowrap ${
              activeView === 'dispatch'
                ? 'bg-[#FF3B30] text-white font-bold shadow-[0_0_10px_rgba(255,59,48,0.4)]'
                : 'text-[#8E9299] hover:text-white hover:bg-[#1A1B1E]'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>PATROL DISPATCH</span>
            {criticalCount > 0 && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF3B30] animate-ping ml-0.5" />
            )}
          </button>
        </div>

        {/* Right: Operational Telemetry & Quick Action Controls */}
        <div className="flex items-center gap-3 justify-between lg:justify-end flex-wrap">
          {/* Telemetry Status Block */}
          <div className="hidden sm:flex items-center gap-4 border-r border-[#2A2D35] pr-3">
            <div className="text-right">
              <div className="text-[10px] text-[#8E9299] uppercase font-bold tracking-wider mb-0.5">
                SYSTEM STATUS
              </div>
              <div className="flex items-center gap-1.5 justify-end">
                <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse" />
                <span className="text-[11px] font-mono text-green-500 font-bold">OPERATIONAL</span>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[10px] text-[#8E9299] uppercase font-bold tracking-wider mb-0.5">
                LIVE NODE
              </div>
              <div className="text-[11px] font-mono text-white font-semibold">
                10.224.{currentCity.id === 'delhi' ? '8.192' : '14.88'}
              </div>
            </div>
          </div>

          {/* City Selection */}
          <div className="flex items-center gap-1.5 bg-[#1A1B1E] px-2.5 py-1.5 rounded-lg border border-[#2A2D35]">
            <MapPin className="w-3.5 h-3.5 text-[#FF3B30] shrink-0" />
            <select
              id="city-selector"
              aria-label="Select Target Operational City"
              value={currentCity.id}
              onChange={(e) => {
                const selected = cities.find((c) => c.id === e.target.value);
                if (selected) onSelectCity(selected);
              }}
              className="bg-transparent text-xs text-white font-mono focus:outline-none cursor-pointer"
            >
              {cities.map((city) => (
                <option key={city.id} value={city.id} className="bg-[#15171C] text-white">
                  {city.name.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          {/* Google Search Grounding - Live Threat Radar */}
          <button
            id="btn-threat-radar"
            onClick={onOpenSearchThreats}
            title="Open Google Search-grounded live cyber threat & NCRP intelligence radar"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-mono font-bold transition-all shadow-[0_0_8px_rgba(245,158,11,0.2)]"
          >
            <Globe className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">SEARCH INTEL</span>
          </button>

          {/* Google Maps Grounding - Tactical Patrol Infrastructure */}
          <button
            id="btn-maps-radar"
            onClick={onOpenMapsPatrol}
            title="Open Google Maps-grounded tactical patrol and surrounding police infrastructure finder"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 text-xs font-mono font-bold transition-all shadow-[0_0_8px_rgba(6,182,212,0.2)]"
          >
            <Navigation className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden md:inline">MAPS RADAR</span>
          </button>

          {/* Simulate Cyber Surge Button */}
          <button
            id="btn-simulate-surge"
            onClick={onSimulateSurge}
            title="Inject simulated coordinated multi-victim cyberattack to test dynamic clustering"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF3B30]/10 border border-[#FF3B30]/30 hover:bg-[#FF3B30]/20 text-[#FF3B30] text-xs font-mono font-bold transition-all hover:scale-105 active:scale-95 shadow-[0_0_10px_rgba(255,59,48,0.15)]"
          >
            <Zap className="w-3.5 h-3.5 text-[#FF3B30] animate-bounce" />
            <span>INJECT SURGE</span>
          </button>

          {/* ML Parameters Modal */}
          <button
            id="btn-ml-params"
            onClick={onOpenParams}
            title="Configure DBSCAN radius, temporal decay half-life, and risk weights"
            className="p-2 rounded-lg bg-[#1A1B1E] hover:bg-[#2A2D35] text-[#8E9299] hover:text-white border border-[#2A2D35] transition-colors"
          >
            <Sliders className="w-4 h-4" />
          </button>

          {/* Police Briefing Dossier */}
          <button
            id="btn-police-briefing"
            onClick={onOpenBriefing}
            title="Generate printable SIH Tactical Police Intelligence Briefing"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1A1B1E] hover:bg-[#2A2D35] text-white border border-[#2A2D35] text-xs font-mono font-medium transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">DOSSIER</span>
          </button>

          {/* Reset Data */}
          <button
            id="btn-reset-data"
            onClick={onResetData}
            title="Reset dataset"
            className="p-2 rounded-lg bg-[#1A1B1E] hover:bg-[#2A2D35] text-[#8E9299] hover:text-white border border-[#2A2D35] transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

