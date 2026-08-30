import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Layers,
  Filter,
  Eye,
  Crosshair,
  PlusCircle,
  AlertOctagon,
  Shield,
  Clock,
  Building,
  Radio,
  Sparkles,
} from 'lucide-react';
import { ATM, Complaint, ClusterInfo, PatrolUnit, CrimeType, BankName } from '../types';

interface GeospatialMapProps {
  atms: ATM[];
  complaints: Complaint[];
  clusters: ClusterInfo[];
  patrols: PatrolUnit[];
  center: [number, number];
  zoom: number;
  selectedAtm: ATM | null;
  onSelectAtm: (atm: ATM | null) => void;
  onAddManualComplaint: (lat: number, lng: number, type: CrimeType, amount: number) => void;
  onDispatchPatrol: (atmId: string) => void;
}

export const GeospatialMap: React.FC<GeospatialMapProps> = ({
  atms,
  complaints,
  clusters,
  patrols,
  center,
  zoom,
  selectedAtm,
  onSelectAtm,
  onAddManualComplaint,
  onDispatchPatrol,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const clustersLayerRef = useRef<L.LayerGroup | null>(null);

  // Layer Visibility Controls
  const [showAtms, setShowAtms] = useState(true);
  const [showComplaints, setShowComplaints] = useState(true);
  const [showClusters, setShowClusters] = useState(true);
  const [showPatrols, setShowPatrols] = useState(true);
  const [showRiskHalos, setShowRiskHalos] = useState(true);

  // Filters
  const [selectedCrimeType, setSelectedCrimeType] = useState<string>('ALL');
  const [selectedBank, setSelectedBank] = useState<string>('ALL');
  const [selectedTimeRange, setSelectedTimeRange] = useState<number>(48); // hours

  // Quick Inject Modal state
  const [injectModalPos, setInjectModalPos] = useState<{ lat: number; lng: number } | null>(null);
  const [injectCrimeType, setInjectCrimeType] = useState<CrimeType>('UPI Fraud');
  const [injectAmount, setInjectAmount] = useState<number>(150000);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center,
        zoom,
        zoomControl: false,
      });

      // Dark theme tiles (CartoDB Dark Matter)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://carto.com/">CARTO</a>, &copy; OpenStreetMap',
        maxZoom: 19,
        subdomains: 'abcd',
      }).addTo(map);

      // Custom Zoom control at bottom right
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // Layer groups
      clustersLayerRef.current = L.layerGroup().addTo(map);
      markersLayerRef.current = L.layerGroup().addTo(map);

      // Map Click event for Manual Incident Injection
      map.on('click', (e: L.LeafletMouseEvent) => {
        setInjectModalPos({ lat: e.latlng.lat, lng: e.latlng.lng });
      });

      mapInstanceRef.current = map;
    } else {
      mapInstanceRef.current.setView(center, zoom, { animate: true });
    }
  }, [center, zoom]);

  // Render & Update Markers
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current || !clustersLayerRef.current) return;

    markersLayerRef.current.clearLayers();
    clustersLayerRef.current.clearLayers();

    // 1. Render DBSCAN Cluster Zones (Polygons / Bounding Circles)
    if (showClusters) {
      clusters.forEach((cl) => {
        const isCritical = cl.threatLevel === 'CRITICAL';
        const isHigh = cl.threatLevel === 'HIGH';

        const color = isCritical ? '#ef4444' : isHigh ? '#f97316' : '#eab308';

        const clusterCircle = L.circle([cl.centerLat, cl.centerLng], {
          radius: cl.radiusMeters,
          color,
          weight: 2,
          opacity: 0.8,
          fillColor: color,
          fillOpacity: 0.15,
          dashArray: isCritical ? undefined : '6, 6',
        });

        clusterCircle.bindTooltip(
          `
          <div class="px-2 py-1 bg-slate-900 text-slate-100 rounded border border-slate-700 text-xs shadow-xl">
            <strong class="text-rose-400 font-bold">${cl.label}</strong><br/>
            <span>Complaints: <b>${cl.complaintCount}</b></span><br/>
            <span>Total Loss: <b>₹${(cl.totalAmountLost / 100000).toFixed(2)} Lakh</b></span>
          </div>
          `,
          { sticky: true, opacity: 0.95 }
        );

        clustersLayerRef.current?.addLayer(clusterCircle);
      });
    }

    // 2. Render Filtered NCRP Complaints
    if (showComplaints) {
      const filteredComplaints = complaints.filter((c) => {
        if (selectedCrimeType !== 'ALL' && c.type !== selectedCrimeType) return false;
        if (c.hoursAgo > selectedTimeRange) return false;
        return true;
      });

      filteredComplaints.forEach((c) => {
        const isClustered = c.clusterId !== -1;
        const color =
          c.type === 'Phishing'
            ? '#f43f5e'
            : c.type === 'UPI Fraud'
            ? '#ec4899'
            : c.type === 'Vishing'
            ? '#a855f7'
            : c.type === 'SIM Swap'
            ? '#e11d48'
            : '#f59e0b';

        const complaintIcon = L.divIcon({
          className: 'custom-complaint-pin',
          html: `
            <div style="
              width: 18px;
              height: 18px;
              border-radius: 50%;
              background-color: ${color};
              border: 2px solid #ffffff;
              box-shadow: 0 0 8px ${color};
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-size: 9px;
              font-weight: bold;
            ">
              ${isClustered ? '!' : '•'}
            </div>
          `,
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        });

        const marker = L.marker([c.lat, c.lng], { icon: complaintIcon });

        marker.bindPopup(`
          <div style="font-family: sans-serif; font-size: 12px; color: #0f172a; min-width: 180px;">
            <div style="font-weight: bold; color: ${color}; font-size: 13px; margin-bottom: 4px;">
              ${c.type} Complaint
            </div>
            <div><b>Ack:</b> ${c.ncrpAckNumber}</div>
            <div><b>Victim:</b> ${c.victimName}</div>
            <div><b>Amount:</b> ₹${c.amountLost.toLocaleString('en-IN')}</div>
            <div><b>Reported:</b> ${c.hoursAgo.toFixed(1)} hrs ago</div>
            <div style="margin-top: 4px; padding: 2px 6px; border-radius: 4px; font-size: 10px; background: ${
              isClustered ? '#fee2e2; color: #991b1b;' : '#f1f5f9; color: #475569;'
            }">
              ${isClustered ? `🚨 In DBSCAN Hotspot #${c.clusterId + 1}` : 'Isolated Incident'}
            </div>
          </div>
        `);

        markersLayerRef.current?.addLayer(marker);
      });
    }

    // 3. Render ATMs with Risk Halos
    if (showAtms) {
      const filteredAtms = atms.filter((a) => {
        if (selectedBank !== 'ALL' && a.bank !== selectedBank) return false;
        return true;
      });

      filteredAtms.forEach((atm) => {
        const isCritical = atm.riskCategory === 'CRITICAL';
        const isHigh = atm.riskCategory === 'HIGH';
        const isModerate = atm.riskCategory === 'MODERATE';

        const color = isCritical
          ? '#ef4444'
          : isHigh
          ? '#f97316'
          : isModerate
          ? '#eab308'
          : '#3b82f6';

        // Risk Halo Circle
        if (showRiskHalos && atm.riskScore > 25) {
          const halo = L.circle([atm.lat, atm.lng], {
            radius: 120 + atm.riskScore * 3.5,
            color,
            weight: 1,
            fillColor: color,
            fillOpacity: isCritical ? 0.25 : 0.15,
          });
          markersLayerRef.current?.addLayer(halo);
        }

        const isSelected = selectedAtm?.id === atm.id;

        const atmIcon = L.divIcon({
          className: 'custom-atm-marker',
          html: `
            <div style="position: relative; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center;">
              ${
                isCritical
                  ? `<div style="position: absolute; width: 34px; height: 34px; border-radius: 50%; background: ${color}; opacity: 0.6; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>`
                  : ''
              }
              <div style="
                width: ${isSelected ? '32px' : '26px'};
                height: ${isSelected ? '32px' : '26px'};
                border-radius: 8px;
                background: ${isSelected ? '#ffffff' : '#0f172a'};
                border: 2px solid ${color};
                box-shadow: 0 0 ${isCritical ? '14px' : '6px'} ${color};
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                color: ${isSelected ? '#0f172a' : '#ffffff'};
                font-weight: bold;
                font-size: 10px;
                transition: all 0.2s ease;
                z-index: 10;
              ">
                <span style="font-size: 8px; line-height: 8px; opacity: 0.8;">${atm.bank.slice(0, 3)}</span>
                <span style="font-size: 10px; line-height: 10px; color: ${color}">${atm.riskScore}</span>
              </div>
            </div>
          `,
          iconSize: [34, 34],
          iconAnchor: [17, 17],
        });

        const marker = L.marker([atm.lat, atm.lng], { icon: atmIcon });

        marker.on('click', () => {
          onSelectAtm(atm);
        });

        marker.bindTooltip(
          `
          <div class="px-2.5 py-1.5 bg-slate-900/95 text-slate-100 rounded-lg border border-slate-700 text-xs shadow-2xl backdrop-blur">
            <div class="flex items-center gap-1.5 font-bold ${isCritical ? 'text-rose-400' : isHigh ? 'text-amber-400' : 'text-blue-400'}">
              <span>${atm.bank} ATM</span>
              <span>•</span>
              <span>Risk: ${atm.riskScore}% (${atm.riskCategory})</span>
            </div>
            <div class="text-[11px] text-slate-300">${atm.name}</div>
            <div class="text-[10px] text-slate-400 mt-1">Surge: ${atm.predictedSurgeTime}</div>
          </div>
          `,
          { sticky: true, opacity: 0.95 }
        );

        markersLayerRef.current?.addLayer(marker);
      });
    }

    // 4. Render Patrol Units
    if (showPatrols) {
      patrols.forEach((patrol) => {
        const isEnRoute = patrol.currentStatus === 'EN_ROUTE';

        const patrolIcon = L.divIcon({
          className: 'custom-patrol-pin',
          html: `
            <div style="
              width: 24px;
              height: 24px;
              border-radius: 50%;
              background: #0284c7;
              border: 2px solid #38bdf8;
              box-shadow: 0 0 10px #0284c7;
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-size: 11px;
            ">
              🚓
            </div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const marker = L.marker([patrol.lat, patrol.lng], { icon: patrolIcon });
        marker.bindPopup(`
          <div style="font-family: sans-serif; font-size: 12px; color: #0f172a;">
            <strong style="color: #0284c7;">${patrol.callSign}</strong><br/>
            <span>Officer: ${patrol.officerInCharge}</span><br/>
            <span>Status: <b style="color: ${isEnRoute ? '#ea580c' : '#16a34a'}">${patrol.currentStatus}</b></span><br/>
            <span>ETA: ${patrol.etaMinutes} mins</span>
          </div>
        `);
        markersLayerRef.current?.addLayer(marker);
      });
    }
  }, [
    atms,
    complaints,
    clusters,
    patrols,
    showAtms,
    showComplaints,
    showClusters,
    showPatrols,
    showRiskHalos,
    selectedCrimeType,
    selectedBank,
    selectedTimeRange,
    selectedAtm,
    onSelectAtm,
  ]);

  const handleManualInjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (injectModalPos) {
      onAddManualComplaint(
        injectModalPos.lat,
        injectModalPos.lng,
        injectCrimeType,
        Number(injectAmount)
      );
      setInjectModalPos(null);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[580px] bg-[#0F1012] rounded-xl overflow-hidden border border-[#2A2D35] shadow-2xl flex flex-col">
      {/* Map Filter & Control Toolbar */}
      <div className="absolute top-3 left-3 z-[1000] flex flex-wrap gap-2 max-w-[calc(100%-80px)]">
        {/* Layer Toggle Dropdown / Pills */}
        <div className="flex items-center gap-1 bg-[#15171C]/95 backdrop-blur-md px-2 py-1.5 rounded-lg border border-[#2A2D35] shadow-lg text-xs font-mono">
          <Layers className="w-3.5 h-3.5 text-[#8E9299] mr-1" />
          
          <button
            id="toggle-atms"
            onClick={() => setShowAtms(!showAtms)}
            className={`px-2 py-1 rounded text-[11px] font-bold transition-all ${
              showAtms ? 'bg-[#FF3B30] text-white shadow-[0_0_8px_rgba(255,59,48,0.4)]' : 'text-[#8E9299] hover:text-white'
            }`}
          >
            ATMs ({atms.length})
          </button>

          <button
            id="toggle-complaints"
            onClick={() => setShowComplaints(!showComplaints)}
            className={`px-2 py-1 rounded text-[11px] font-bold transition-all ${
              showComplaints ? 'bg-[#2A2D35] text-amber-400 border border-amber-500/40' : 'text-[#8E9299] hover:text-white'
            }`}
          >
            NCRP ({complaints.length})
          </button>

          <button
            id="toggle-clusters"
            onClick={() => setShowClusters(!showClusters)}
            className={`px-2 py-1 rounded text-[11px] font-bold transition-all ${
              showClusters ? 'bg-[#2A2D35] text-purple-400 border border-purple-500/40' : 'text-[#8E9299] hover:text-white'
            }`}
          >
            DBSCAN ({clusters.length})
          </button>

          <button
            id="toggle-patrols"
            onClick={() => setShowPatrols(!showPatrols)}
            className={`px-2 py-1 rounded text-[11px] font-bold transition-all ${
              showPatrols ? 'bg-[#2A2D35] text-cyan-400 border border-cyan-500/40' : 'text-[#8E9299] hover:text-white'
            }`}
          >
            PATROLS ({patrols.length})
          </button>
        </div>

        {/* Crime Type Filter */}
        <div className="flex items-center gap-1.5 bg-[#15171C]/95 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-[#2A2D35] shadow-lg text-xs font-mono">
          <Filter className="w-3.5 h-3.5 text-[#FF3B30]" />
          <select
            id="crime-type-filter"
            aria-label="Filter by Crime Type"
            value={selectedCrimeType}
            onChange={(e) => setSelectedCrimeType(e.target.value)}
            className="bg-transparent text-white font-mono focus:outline-none cursor-pointer"
          >
            <option value="ALL" className="bg-[#15171C]">ALL INCIDENTS</option>
            <option value="UPI Fraud" className="bg-[#15171C]">UPI FRAUD</option>
            <option value="Phishing" className="bg-[#15171C]">PHISHING</option>
            <option value="Vishing" className="bg-[#15171C]">VISHING</option>
            <option value="OTP Scam" className="bg-[#15171C]">OTP SCAM</option>
            <option value="SIM Swap" className="bg-[#15171C]">SIM SWAP</option>
            <option value="Card Cloning" className="bg-[#15171C]">CARD CLONING</option>
          </select>
        </div>

        {/* Bank Filter */}
        <div className="flex items-center gap-1.5 bg-[#15171C]/95 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-[#2A2D35] shadow-lg text-xs font-mono">
          <Building className="w-3.5 h-3.5 text-cyan-400" />
          <select
            id="bank-filter"
            aria-label="Filter by Bank Entity"
            value={selectedBank}
            onChange={(e) => setSelectedBank(e.target.value)}
            className="bg-transparent text-white font-mono focus:outline-none cursor-pointer"
          >
            <option value="ALL" className="bg-[#15171C]">ALL BANKS</option>
            <option value="SBI" className="bg-[#15171C]">SBI</option>
            <option value="HDFC" className="bg-[#15171C]">HDFC</option>
            <option value="ICICI" className="bg-[#15171C]">ICICI</option>
            <option value="PNB" className="bg-[#15171C]">PNB</option>
            <option value="Axis Bank" className="bg-[#15171C]">AXIS BANK</option>
            <option value="Bank of Baroda" className="bg-[#15171C]">BOB</option>
          </select>
        </div>

        {/* Time Window Slider/Pills */}
        <div className="flex items-center gap-1.5 bg-[#15171C]/95 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-[#2A2D35] shadow-lg text-xs font-mono">
          <Clock className="w-3.5 h-3.5 text-amber-400" />
          <select
            id="time-range-filter"
            aria-label="Time Window Range"
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(Number(e.target.value))}
            className="bg-transparent text-white font-mono focus:outline-none cursor-pointer"
          >
            <option value={6} className="bg-[#15171C]">LAST 6H</option>
            <option value={12} className="bg-[#15171C]">LAST 12H</option>
            <option value={24} className="bg-[#15171C]">LAST 24H</option>
            <option value={48} className="bg-[#15171C]">LAST 48H</option>
          </select>
        </div>
      </div>

      {/* Map Canvas */}
      <div id="leaflet-map-canvas" ref={mapContainerRef} className="w-full h-full flex-1 z-0 cursor-crosshair" />

      {/* Map Footer Intelligence Legend */}
      <div className="bg-[#15171C] border-t border-[#2A2D35] px-4 py-2 flex flex-wrap items-center justify-between text-xs text-[#8E9299] font-mono gap-3 z-10">
        <div className="flex items-center gap-4 flex-wrap">
          <span className="font-bold text-[#8E9299] text-[10px] uppercase tracking-widest">
            RISK MATRIX:
          </span>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#FF3B30] shadow-[0_0_8px_#FF3B30] animate-pulse"></span>
            <span className="text-white text-[11px]">CRITICAL (&gt;75%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-orange-500"></span>
            <span className="text-white text-[11px]">HIGH (50-75%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
            <span className="text-white text-[11px]">ELEVATED (25-50%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_6px_cyan]"></span>
            <span className="text-white text-[11px]">SECURE (&lt;25%)</span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-[#8E9299] text-[10px] uppercase tracking-wider">
          <span>MAPBOX CORE V4.2 // CLICK MAP TO INJECT INCIDENT</span>
        </div>
      </div>

      {/* Manual Complaint Injection Popup Modal */}
      {injectModalPos && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-[1100] flex items-center justify-center p-4">
          <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-5 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between mb-4 border-b border-[#2A2D35] pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-[#FF3B30]/10 text-[#FF3B30] border border-[#FF3B30]/30">
                  <PlusCircle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm font-mono uppercase">INJECT LIVE INCIDENT</h4>
                  <p className="text-[10px] font-mono text-[#8E9299]">
                    GEO: {injectModalPos.lat.toFixed(4)}, {injectModalPos.lng.toFixed(4)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setInjectModalPos(null)}
                className="text-[#8E9299] hover:text-white text-sm font-mono font-bold px-2 py-1 rounded hover:bg-[#1A1B1E]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleManualInjectSubmit} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-[#8E9299] text-[10px] uppercase font-bold tracking-widest mb-1">
                  CYBERCRIME CATEGORY
                </label>
                <select
                  aria-label="Incident Cybercrime Category"
                  value={injectCrimeType}
                  onChange={(e) => setInjectCrimeType(e.target.value as CrimeType)}
                  className="w-full bg-[#1A1B1E] border border-[#2A2D35] rounded-lg px-3 py-2 text-white focus:border-[#FF3B30] focus:outline-none"
                >
                  <option value="UPI Fraud">UPI Fraud (Instant QR / Payment Link)</option>
                  <option value="Phishing">Phishing (Fake Banking APK / Link)</option>
                  <option value="Vishing">Vishing (Fake Officer / Bank Call)</option>
                  <option value="OTP Scam">OTP Scam (Social Engineering)</option>
                  <option value="SIM Swap">SIM Swap (High Value Cashout)</option>
                  <option value="Card Cloning">Card Cloning / Skimming</option>
                  <option value="Loan App Scam">Loan App Extortion</option>
                </select>
              </div>

              <div>
                <label className="block text-[#8E9299] text-[10px] uppercase font-bold tracking-widest mb-1">
                  FINANCIAL LOSS AMOUNT (₹)
                </label>
                <input
                  type="number"
                  min="5000"
                  max="2000000"
                  step="5000"
                  value={injectAmount}
                  onChange={(e) => setInjectAmount(Number(e.target.value))}
                  className="w-full bg-[#1A1B1E] border border-[#2A2D35] rounded-lg px-3 py-2 text-white font-mono focus:border-[#FF3B30] focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setInjectModalPos(null)}
                  className="px-3 py-2 rounded-lg bg-[#1A1B1E] hover:bg-[#2A2D35] text-[#8E9299] font-medium transition-colors"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#FF3B30] hover:bg-[#FF3B30]/90 text-white font-bold shadow-[0_0_12px_rgba(255,59,48,0.4)] transition-all uppercase"
                >
                  SIMULATE & RECALCULATE
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
