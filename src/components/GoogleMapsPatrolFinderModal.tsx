import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Shield,
  Navigation,
  ExternalLink,
  Loader2,
  Building,
  Radio,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import { ATM, CityPreset } from '../types';

interface GoogleMapsPatrolFinderModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetAtm?: ATM | null;
  currentCity: CityPreset;
}

interface MapsGroundingChunk {
  maps?: {
    title?: string;
    uri?: string;
    placeAnswerSources?: {
      reviewSnippets?: string[];
    };
  };
  web?: {
    title?: string;
    uri?: string;
  };
}

export const GoogleMapsPatrolFinderModal: React.FC<GoogleMapsPatrolFinderModalProps> = ({
  isOpen,
  onClose,
  targetAtm,
  currentCity,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [intelText, setIntelText] = useState<string | null>(null);
  const [groundingChunks, setGroundingChunks] = useState<MapsGroundingChunk[]>([]);
  const [isFallback, setIsFallback] = useState(false);

  const targetLat = targetAtm ? targetAtm.lat : currentCity.center[0];
  const targetLng = targetAtm ? targetAtm.lng : currentCity.center[1];
  const targetName = targetAtm ? `${targetAtm.bank} ATM - ${targetAtm.name}` : `${currentCity.name} Hotspot Perimeter`;

  const fetchMapsGrounding = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/ai/maps-grounding-patrol', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lat: targetLat,
          lng: targetLng,
          targetName,
          city: currentCity.name,
        }),
      });
      const data = await res.json();
      setIntelText(data.text || '');
      setGroundingChunks(data.groundingChunks || []);
      setIsFallback(!!data.isFallback);
    } catch (err) {
      console.error(err);
      setIntelText('Failed to reach Google Maps Grounding service.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchMapsGrounding();
    }
  }, [isOpen, targetAtm, currentCity.id]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 font-mono">
      <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-5 max-w-3xl w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2A2D35] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-400">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white text-sm uppercase tracking-wide">
                  GOOGLE MAPS GROUNDING • TACTICAL PATROL & INFRASTRUCTURE RADAR
                </h3>
                <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/30">
                  GEMINI 2.5 FLASH
                </span>
              </div>
              <p className="text-[11px] text-[#8E9299]">
                Live spatial grounding for Police Stations, PCR Bases & Bank Branches near target coordinates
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

        {/* Target Meta */}
        <div className="bg-[#1A1B1E] p-3 rounded-lg border border-[#2A2D35] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <span className="text-[#8E9299] block text-[10px] uppercase font-bold">TARGET LOCATION</span>
            <span className="text-white font-bold">{targetName}</span>
            <span className="text-[#8E9299] text-[11px] ml-2 font-mono">
              ({targetLat.toFixed(5)}, {targetLng.toFixed(5)})
            </span>
          </div>
          <button
            onClick={fetchMapsGrounding}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-bold transition-all uppercase"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>QUERYING MAPS...</span>
              </>
            ) : (
              <>
                <Navigation className="w-3.5 h-3.5" />
                <span>RE-SCAN PERIMETER</span>
              </>
            )}
          </button>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="p-8 text-center space-y-3 bg-[#0F1012] rounded-xl border border-[#2A2D35]">
            <Loader2 className="w-8 h-8 text-cyan-400 animate-spin mx-auto" />
            <p className="text-xs text-[#8E9299]">
              Querying Google Maps Grounding tool with location coordinates ({targetLat}, {targetLng})...
            </p>
          </div>
        )}

        {/* Grounding Intelligence Output */}
        {!isLoading && intelText && (
          <div className="space-y-4">
            {/* AI Grounded Summary */}
            <div className="bg-[#0F1012] p-4 rounded-xl border border-[#2A2D35] space-y-2">
              <div className="flex items-center justify-between text-cyan-400 font-bold text-xs uppercase">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>TACTICAL SPATIAL INTELLIGENCE REPORT</span>
                </span>
                {isFallback && (
                  <span className="text-amber-400 text-[10px]">OFFLINE SIMULATION</span>
                )}
              </div>
              <div className="text-xs text-[#E0E0E0] whitespace-pre-wrap leading-relaxed font-mono">
                {intelText}
              </div>
            </div>

            {/* Verified Google Maps Places Links (Mandatory Requirement) */}
            <div className="bg-[#1A1B1E] p-4 rounded-xl border border-cyan-500/30 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-300 uppercase">
                <Building className="w-4 h-4" />
                <span>VERIFIED GOOGLE MAPS LOCATIONS & DISPATCH POINTS ({groundingChunks.length} FOUND)</span>
              </div>
              <p className="text-[10px] text-[#8E9299]">
                Direct Google Maps place links verified by Maps Grounding engine. Click to open turn-by-turn navigation or dispatch PCR vans.
              </p>

              {groundingChunks.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {groundingChunks.map((chunk, idx) => {
                    const title = chunk.maps?.title || chunk.web?.title || `Maps Destination #${idx + 1}`;
                    const uri = chunk.maps?.uri || chunk.web?.uri || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(targetName)}`;
                    const snippets = chunk.maps?.placeAnswerSources?.reviewSnippets;

                    return (
                      <a
                        key={idx}
                        href={uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2.5 rounded-lg bg-[#0F1012] hover:bg-[#15171C] border border-[#2A2D35] hover:border-cyan-400 transition-all flex flex-col justify-between group"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0 group-hover:scale-110 transition-transform" />
                            <span className="text-xs font-bold text-white group-hover:text-cyan-300 line-clamp-1">
                              {title}
                            </span>
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-[#8E9299] group-hover:text-cyan-400 shrink-0" />
                        </div>
                        {snippets && snippets.length > 0 && (
                          <p className="text-[10px] text-[#8E9299] mt-1.5 line-clamp-2 italic">
                            "{snippets[0]}"
                          </p>
                        )}
                        <span className="text-[9px] text-cyan-400/80 mt-2 font-mono flex items-center gap-1">
                          <span>OPEN IN GOOGLE MAPS</span>
                          <span>→</span>
                        </span>
                      </a>
                    );
                  })}
                </div>
              ) : (
                <div className="text-xs text-[#8E9299] py-2">
                  <p>Searching Google Maps for nearest police stations...</p>
                  <a
                    href={`https://www.google.com/maps/search/police+station/@${targetLat},${targetLng},14z`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-cyan-400 hover:underline mt-2 text-xs font-bold"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Open Nearby Police Stations on Google Maps</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-[#2A2D35]">
          <span className="text-[10px] text-[#8E9299]">
            Powered by Google Maps Grounding Tool on @google/genai
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#1A1B1E] hover:bg-[#2A2D35] text-white text-xs font-bold uppercase transition-colors"
          >
            Close Radar
          </button>
        </div>
      </div>
    </div>
  );
};
