import React, { useState, useEffect } from 'react';
import {
  Globe,
  Search,
  ExternalLink,
  Loader2,
  Sparkles,
  ShieldAlert,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import { CityPreset } from '../types';

interface LiveThreatRadarModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCity: CityPreset;
}

interface SearchGroundingChunk {
  web?: {
    title?: string;
    uri?: string;
  };
}

const PRESET_TOPICS = [
  'ATM cashout fraud & skimmers',
  'UPI QR & phishing gangs',
  'Mule bank account busts & Section 91 CrPC',
  'SIM swap & OTP interception wave',
  'NCRP cybercrime alerts & I4C advisories',
];

export const LiveThreatRadarModal: React.FC<LiveThreatRadarModalProps> = ({
  isOpen,
  onClose,
  currentCity,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<string>(PRESET_TOPICS[0]);
  const [customQuery, setCustomQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [threatReport, setThreatReport] = useState<string | null>(null);
  const [groundingChunks, setGroundingChunks] = useState<SearchGroundingChunk[]>([]);
  const [isFallback, setIsFallback] = useState(false);

  const fetchSearchGrounding = async (topicToQuery: string) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/ai/search-grounding-threats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city: currentCity.name,
          topic: topicToQuery,
        }),
      });
      const data = await res.json();
      setThreatReport(data.text || '');
      setGroundingChunks(data.groundingChunks || []);
      setIsFallback(!!data.isFallback);
    } catch (err) {
      console.error(err);
      setThreatReport('Failed to query Google Search Grounding threat intel.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchSearchGrounding(selectedTopic);
    }
  }, [isOpen, selectedTopic, currentCity.id]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customQuery.trim()) {
      fetchSearchGrounding(customQuery.trim());
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 font-mono">
      <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-5 max-w-4xl w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2A2D35] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-400">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white text-sm uppercase tracking-wide">
                  GOOGLE SEARCH GROUNDING • LIVE CYBER THREAT & NCRP INTEL RADAR
                </h3>
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                  GEMINI 2.5 FLASH
                </span>
              </div>
              <p className="text-[11px] text-[#8E9299]">
                Live Google Search-grounded cybercrime modus operandi, banking alerts & NCRP intelligence for {currentCity.name}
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

        {/* Topic Pills & Search Bar */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="text-[10px] text-[#8E9299] uppercase font-bold shrink-0">INTEL FOCUS:</span>
            {PRESET_TOPICS.map((topic) => (
              <button
                key={topic}
                onClick={() => {
                  setSelectedTopic(topic);
                  setCustomQuery('');
                }}
                className={`px-2.5 py-1 rounded text-[11px] font-bold whitespace-nowrap transition-all uppercase ${
                  selectedTopic === topic && !customQuery
                    ? 'bg-amber-500 text-black shadow-[0_0_10px_rgba(245,158,11,0.4)]'
                    : 'bg-[#1A1B1E] text-[#8E9299] hover:text-white border border-[#2A2D35]'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>

          {/* Custom Search Query */}
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#8E9299] absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder={`Search custom cyber threat query in ${currentCity.name} (e.g. 'SBI card cloning arrest', 'WhatsApp APK banking trojan')...`}
                value={customQuery}
                onChange={(e) => setCustomQuery(e.target.value)}
                className="w-full bg-[#0F1012] border border-[#2A2D35] rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-[#8E9299] focus:outline-none focus:border-amber-400 font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase flex items-center gap-1.5 transition-all shadow-[0_0_10px_rgba(245,158,11,0.3)] shrink-0"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>SEARCHING...</span>
                </>
              ) : (
                <>
                  <Globe className="w-3.5 h-3.5" />
                  <span>SEARCH INTEL</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="p-8 text-center space-y-3 bg-[#0F1012] rounded-xl border border-[#2A2D35]">
            <Loader2 className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
            <p className="text-xs text-[#8E9299]">
              Querying Google Search Grounding for live Indian cybercrime feeds, police advisories & news...
            </p>
          </div>
        )}

        {/* Threat Intelligence Output */}
        {!isLoading && threatReport && (
          <div className="space-y-4">
            {/* AI Synthesized Intelligence Dossier */}
            <div className="bg-[#0F1012] p-4 rounded-xl border border-[#2A2D35] space-y-2">
              <div className="flex items-center justify-between text-amber-400 font-bold text-xs uppercase">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>GROUNDED THREAT INTELLIGENCE DOSSIER ({currentCity.name.toUpperCase()})</span>
                </span>
                {isFallback && (
                  <span className="text-amber-400 text-[10px]">OFFLINE SIMULATION</span>
                )}
              </div>
              <div className="text-xs text-[#E0E0E0] whitespace-pre-wrap leading-relaxed font-mono">
                {threatReport}
              </div>
            </div>

            {/* Verified Web Search Sources (Google Search Grounding Chunks) */}
            <div className="bg-[#1A1B1E] p-4 rounded-xl border border-amber-500/30 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase">
                <Globe className="w-4 h-4" />
                <span>GROUNDED WEB SOURCES & ADVISORIES ({groundingChunks.length} CITATIONS)</span>
              </div>
              <p className="text-[10px] text-[#8E9299]">
                Live web sources retrieved via Google Search Grounding tool to verify recent modus operandi and case details.
              </p>

              {groundingChunks.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {groundingChunks.map((chunk, idx) => {
                    const title = chunk.web?.title || `Web Intelligence Source #${idx + 1}`;
                    const uri = chunk.web?.uri || 'https://cybercrime.gov.in';

                    return (
                      <a
                        key={idx}
                        href={uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2.5 rounded-lg bg-[#0F1012] hover:bg-[#15171C] border border-[#2A2D35] hover:border-amber-400 transition-all flex flex-col justify-between group"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded bg-amber-500/10 text-amber-400 flex items-center justify-center text-[10px] font-bold shrink-0">
                              {idx + 1}
                            </span>
                            <span className="text-xs font-bold text-white group-hover:text-amber-300 line-clamp-1">
                              {title}
                            </span>
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-[#8E9299] group-hover:text-amber-400 shrink-0" />
                        </div>
                        <span className="text-[9px] text-[#8E9299] mt-2 font-mono truncate">
                          {uri}
                        </span>
                      </a>
                    );
                  })}
                </div>
              ) : (
                <div className="text-xs text-[#8E9299] py-2">
                  <p>Direct official cybercrime portal links:</p>
                  <div className="flex gap-4 mt-2">
                    <a
                      href="https://cybercrime.gov.in"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-amber-400 hover:underline flex items-center gap-1 font-bold"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>National Cyber Crime Reporting Portal (NCRP)</span>
                    </a>
                    <a
                      href="https://i4c.mha.gov.in"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-amber-400 hover:underline flex items-center gap-1 font-bold"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Indian Cyber Crime Coordination Centre (I4C)</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-[#2A2D35]">
          <span className="text-[10px] text-[#8E9299]">
            Powered by Google Search Grounding Tool on @google/genai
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
