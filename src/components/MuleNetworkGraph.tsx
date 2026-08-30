import React, { useState } from 'react';
import {
  Share2,
  Lock,
  CheckCircle,
  AlertOctagon,
  Info,
  Shield,
  ArrowRight,
  Sparkles,
  Search,
  Loader2,
} from 'lucide-react';
import { MuleNode, MuleLink } from '../types';

interface MuleNetworkGraphProps {
  network: { nodes: MuleNode[]; links: MuleLink[] };
  onFreezeMuleAccount: (muleId: string) => void;
}

export const MuleNetworkGraph: React.FC<MuleNetworkGraphProps> = ({
  network,
  onFreezeMuleAccount,
}) => {
  const [selectedNode, setSelectedNode] = useState<MuleNode | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [frozenMules, setFrozenMules] = useState<Set<string>>(new Set());
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);

  const handleFreeze = (nodeId: string) => {
    setFrozenMules((prev) => new Set(prev).add(nodeId));
    onFreezeMuleAccount(nodeId);
  };

  const handleRunAiAmlAnalysis = async () => {
    setIsLoadingAi(true);
    try {
      const res = await fetch('/api/ai/mule-syndicate-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nodes: network.nodes,
          links: network.links,
        }),
      });
      const data = await res.json();
      if (data.analysis) {
        setAiAnalysis(data.analysis);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingAi(false);
    }
  };

  // Group nodes by type for columnar layout in SVG
  const victims = network.nodes.filter((n) => n.type === 'VICTIM');
  const complaints = network.nodes.filter((n) => n.type === 'COMPLAINT');
  const mules = network.nodes.filter((n) => n.type === 'MULE_ACCOUNT');
  const transferLayers = network.nodes.filter((n) => n.type === 'TRANSFER_LAYER');
  const atms = network.nodes.filter((n) => n.type === 'ATM');

  // Compute layout positions
  const width = 960;
  const height = 500;

  const getColumnX = (type: string) => {
    switch (type) {
      case 'VICTIM':
        return 90;
      case 'COMPLAINT':
        return 270;
      case 'MULE_ACCOUNT':
        return 490;
      case 'TRANSFER_LAYER':
        return 700;
      case 'ATM':
        return 880;
      default:
        return 450;
    }
  };

  const getRowY = (index: number, total: number) => {
    if (total === 1) return height / 2;
    const padding = 60;
    const available = height - padding * 2;
    return padding + (index / (total - 1)) * available;
  };

  // Assign computed positions
  const positionedNodes: (MuleNode & { x: number; y: number })[] = [];

  victims.forEach((n, idx) => {
    positionedNodes.push({ ...n, x: getColumnX(n.type), y: getRowY(idx, victims.length) });
  });

  complaints.forEach((n, idx) => {
    positionedNodes.push({ ...n, x: getColumnX(n.type), y: getRowY(idx, complaints.length) });
  });

  mules.forEach((n, idx) => {
    positionedNodes.push({ ...n, x: getColumnX(n.type), y: getRowY(idx, mules.length) });
  });

  transferLayers.forEach((n, idx) => {
    positionedNodes.push({ ...n, x: getColumnX(n.type), y: getRowY(idx, transferLayers.length) });
  });

  atms.forEach((n, idx) => {
    positionedNodes.push({ ...n, x: getColumnX(n.type), y: getRowY(idx, atms.length) });
  });

  const nodeMap = new Map(positionedNodes.map((n) => [n.id, n]));

  return (
    <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-4 shadow-xl space-y-3.5 flex flex-col font-mono">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#2A2D35] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-[#FF3B30]" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wide">
              Neo4j Graph Explorer: Mule Accounts & Multi-Hop Pipeline
            </h3>
            <span className="text-[9px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
              GRAPH ACTIVE
            </span>
          </div>
          <p className="text-[11px] text-[#8E9299] mt-0.5 font-sans">
            Tracing money trails from initial cyber fraud through intermediary mule accounts to target cashout ATMs.
          </p>
        </div>

        {/* Actions & Search */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleRunAiAmlAnalysis}
            disabled={isLoadingAi}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold border border-amber-500/40 transition-colors uppercase"
          >
            {isLoadingAi ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>ANALYZING AML TRAILS...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>{aiAnalysis ? 'REFRESH AI AML REPORT' : 'AI AML SYNDICATE REPORT'}</span>
              </>
            )}
          </button>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#8E9299] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search node / account..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#1A1B1E] border border-[#2A2D35] rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-[#8E9299] focus:outline-none focus:border-[#FF3B30] w-48 font-mono"
            />
          </div>
        </div>
      </div>

      {/* AI AML Dossier if Generated */}
      {aiAnalysis && (
        <div className="bg-[#0F1012] p-3.5 rounded-xl border border-amber-500/40 space-y-1.5 text-xs">
          <div className="flex items-center justify-between text-amber-400 font-bold uppercase text-[11px]">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI AML FINANCIAL FORENSICS (GEMINI 3.7 FLASH)</span>
            </span>
            <button
              onClick={() => setAiAnalysis(null)}
              className="text-[#8E9299] hover:text-white"
            >
              ✕
            </button>
          </div>
          <div className="text-[#E0E0E0] whitespace-pre-wrap leading-relaxed font-mono text-[11px]">
            {aiAnalysis}
          </div>
        </div>
      )}

      {/* Layer Labels */}
      <div className="grid grid-cols-5 text-center text-[10px] font-bold uppercase tracking-wider text-[#8E9299] bg-[#1A1B1E] p-2 rounded-lg border border-[#2A2D35]">
        <span className="text-pink-400">1. VICTIMS</span>
        <span className="text-[#FF3B30]">2. NCRP COMPLAINTS</span>
        <span className="text-amber-400">3. MULE ACCOUNTS</span>
        <span className="text-purple-400">4. AGGREGATOR WALLET</span>
        <span className="text-red-400">5. CASHOUT ATMS</span>
      </div>

      {/* Graph Visualizer Canvas */}
      <div className="relative w-full h-[500px] bg-[#0F1012] rounded-xl border border-[#2A2D35] overflow-x-auto overflow-y-hidden flex items-center justify-center">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full min-w-[750px] select-none"
        >
          <defs>
            <marker
              id="arrow-flagged"
              viewBox="0 0 10 10"
              refX="16"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#FF3B30" />
            </marker>
          </defs>

          {/* Links */}
          {network.links.map((link, idx) => {
            const src = nodeMap.get(link.source);
            const tgt = nodeMap.get(link.target);
            if (!src || !tgt) return null;

            const isHighlighted =
              selectedNode &&
              (selectedNode.id === src.id || selectedNode.id === tgt.id);

            return (
              <g key={`link-${idx}`}>
                <line
                  x1={src.x}
                  y1={src.y}
                  x2={tgt.x}
                  y2={tgt.y}
                  stroke={isHighlighted ? '#FF3B30' : '#2A2D35'}
                  strokeWidth={isHighlighted ? 2.5 : 1.2}
                  strokeDasharray={link.status === 'FLAGGED' ? '4,4' : undefined}
                  markerEnd="url(#arrow-flagged)"
                  opacity={isHighlighted ? 1 : 0.7}
                  className={link.status === 'FLAGGED' ? 'animate-pulse' : ''}
                />
              </g>
            );
          })}

          {/* Positioned Nodes */}
          {positionedNodes.map((node) => {
            const isSelected = selectedNode?.id === node.id;
            const isFrozen = frozenMules.has(node.id);

            let nodeColor = '#3b82f6';
            if (node.type === 'VICTIM') nodeColor = '#ec4899';
            else if (node.type === 'COMPLAINT') nodeColor = '#FF3B30';
            else if (node.type === 'MULE_ACCOUNT') nodeColor = isFrozen ? '#22c55e' : '#f59e0b';
            else if (node.type === 'TRANSFER_LAYER') nodeColor = '#a855f7';
            else if (node.type === 'ATM') nodeColor = '#FF3B30';

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => setSelectedNode(node)}
                className="cursor-pointer transition-transform hover:scale-110"
              >
                {/* Ping animation for target ATMs or high risk mules */}
                {(node.type === 'ATM' || (node.risk && node.risk > 85 && !isFrozen)) && (
                  <circle
                    r={18}
                    fill={nodeColor}
                    opacity={0.3}
                    className="animate-ping"
                  />
                )}

                {/* Node Outer Circle */}
                <circle
                  r={isSelected ? 16 : 13}
                  fill="#15171C"
                  stroke={nodeColor}
                  strokeWidth={isSelected ? 3 : 2}
                  filter="drop-shadow(0 0 6px rgba(0,0,0,0.8))"
                />

                {/* Node Inner Icon / Text */}
                <text
                  textAnchor="middle"
                  dy="4"
                  fill="#ffffff"
                  fontSize="9"
                  fontWeight="bold"
                >
                  {node.type === 'VICTIM'
                    ? '👤'
                    : node.type === 'COMPLAINT'
                    ? '🚨'
                    : node.type === 'MULE_ACCOUNT'
                    ? isFrozen
                      ? '🔒'
                      : '💳'
                    : node.type === 'TRANSFER_LAYER'
                    ? '⚡'
                    : '🏧'}
                </text>

                {/* Label Below */}
                <text
                  textAnchor="middle"
                  dy={isSelected ? 26 : 22}
                  fill={isSelected ? '#ffffff' : '#8E9299'}
                  fontSize="9"
                  fontFamily="monospace"
                  fontWeight={isSelected ? 'bold' : 'normal'}
                >
                  {node.label.length > 18 ? node.label.slice(0, 18) + '...' : node.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Selected Node Inspector Flyout */}
        {selectedNode && (
          <div className="absolute top-4 right-4 bg-[#15171C]/95 border border-[#2A2D35] rounded-xl p-4 shadow-2xl max-w-xs w-full backdrop-blur-md text-xs space-y-2.5 z-20 font-mono">
            <div className="flex items-center justify-between border-b border-[#2A2D35] pb-2">
              <span className="font-bold text-[#8E9299] uppercase tracking-wider text-[10px]">
                NODE INSPECTOR
              </span>
              <button
                onClick={() => setSelectedNode(null)}
                className="text-[#8E9299] hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <div>
              <h4 className="font-bold text-white text-xs">{selectedNode.label}</h4>
              <p className="text-[#8E9299] text-[10px] mt-0.5">TYPE: {selectedNode.type}</p>
            </div>

            {selectedNode.amount && (
              <div className="bg-[#1A1B1E] p-2 rounded border border-[#2A2D35] flex justify-between">
                <span className="text-[#8E9299]">Value:</span>
                <span className="font-bold text-amber-400">
                  ₹{selectedNode.amount.toLocaleString('en-IN')}
                </span>
              </div>
            )}

            {selectedNode.bank && (
              <div className="bg-[#1A1B1E] p-2 rounded border border-[#2A2D35] flex justify-between">
                <span className="text-[#8E9299]">Bank:</span>
                <span className="font-bold text-white">{selectedNode.bank}</span>
              </div>
            )}

            {selectedNode.risk && (
              <div className="bg-[#1A1B1E] p-2 rounded border border-[#2A2D35] flex justify-between">
                <span className="text-[#8E9299]">Risk Index:</span>
                <span className="font-bold text-[#FF3B30]">{selectedNode.risk}% CRITICAL</span>
              </div>
            )}

            {selectedNode.type === 'MULE_ACCOUNT' && (
              <button
                onClick={() => handleFreeze(selectedNode.id)}
                disabled={frozenMules.has(selectedNode.id)}
                className={`w-full py-2 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md uppercase ${
                  frozenMules.has(selectedNode.id)
                    ? 'bg-green-600/20 text-green-400 border border-green-500/40'
                    : 'bg-[#FF3B30] hover:bg-[#FF3B30]/90 text-white shadow-[0_0_10px_rgba(255,59,48,0.4)]'
                }`}
              >
                {frozenMules.has(selectedNode.id) ? (
                  <>
                    <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                    <span>MULE FROZEN (NPCI)</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>FREEZE MULE ACCOUNT</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Forensic Intelligence Footer */}
      <div className="bg-[#1A1B1E] p-2.5 rounded-lg border border-[#2A2D35] flex flex-col sm:flex-row items-center justify-between text-xs text-[#8E9299] gap-2">
        <span className="flex items-center gap-1.5 font-sans">
          <Shield className="w-3.5 h-3.5 text-green-500 shrink-0" />
          <span>
            <strong className="text-white font-mono uppercase">AML Intelligence:</strong> Correlating multiple NCRP complaints to common mule accounts allows proactive cashout prevention before perpetrators reach the ATM.
          </span>
        </span>
      </div>
    </div>
  );
};

