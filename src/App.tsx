/**
 * CASH TRACE - Predictive Analytics for Cash Withdrawal Forecasting to Combat Cybercrime (SIH26184)
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  CITY_PRESETS,
  DEFAULT_PARAMETERS,
  INITIAL_ATMS,
  INITIAL_COMPLAINTS,
  INITIAL_PATROLS,
} from './data/mockData';
import {
  ATM,
  Complaint,
  ClusterInfo,
  PatrolUnit,
  ModelParameters,
  CityPreset,
  CrimeType,
} from './types';
import {
  runDbscan,
  calculateAtmRiskScores,
  generateForecastData,
  generateMuleNetwork,
} from './utils/mlEngine';
import { Navbar } from './components/Navbar';
import { GeospatialMap } from './components/GeospatialMap';
import { AtmDetailsPanel } from './components/AtmDetailsPanel';
import { PredictiveAnalyticsView } from './components/PredictiveAnalyticsView';
import { MuleNetworkGraph } from './components/MuleNetworkGraph';
import { DispatchConsole } from './components/DispatchConsole';
import { SimulationControlModal } from './components/SimulationControlModal';
import { PoliceBriefingModal } from './components/PoliceBriefingModal';
import { GoogleMapsPatrolFinderModal } from './components/GoogleMapsPatrolFinderModal';
import { LiveThreatRadarModal } from './components/LiveThreatRadarModal';

export default function App() {
  // 1. City & View States
  const [currentCity, setCurrentCity] = useState<CityPreset>(CITY_PRESETS[0]);
  const [activeView, setActiveView] = useState<'map' | 'analytics' | 'mule_graph' | 'dispatch'>('map');

  // 2. Data States
  const [atmsByCity, setAtmsByCity] = useState<Record<string, ATM[]>>(INITIAL_ATMS);
  const [complaintsByCity, setComplaintsByCity] = useState<Record<string, Complaint[]>>(INITIAL_COMPLAINTS);
  const [patrols, setPatrols] = useState<PatrolUnit[]>(INITIAL_PATROLS);
  const [parameters, setParameters] = useState<ModelParameters>(DEFAULT_PARAMETERS);

  // 3. UI Modal / Selection States
  const [selectedAtm, setSelectedAtm] = useState<ATM | null>(null);
  const [isParamsModalOpen, setIsParamsModalOpen] = useState<boolean>(false);
  const [isBriefingModalOpen, setIsBriefingModalOpen] = useState<boolean>(false);
  const [isMapsModalOpen, setIsMapsModalOpen] = useState<boolean>(false);
  const [isThreatRadarModalOpen, setIsThreatRadarModalOpen] = useState<boolean>(false);
  const [mapsTargetAtm, setMapsTargetAtm] = useState<ATM | null>(null);
  const [notificationToast, setNotificationToast] = useState<string | null>(null);

  // Current City Raw Data
  const rawAtms = atmsByCity[currentCity.id] || INITIAL_ATMS['delhi'] || [];
  const rawComplaints = complaintsByCity[currentCity.id] || INITIAL_COMPLAINTS['delhi'] || [];

  // 4. Reactive ML Engine Execution (DBSCAN + Kernel Density + Temporal Decay)
  const { updatedComplaints, clusters } = useMemo(() => {
    return runDbscan(rawComplaints, parameters.dbscanEps, parameters.dbscanMinSamples);
  }, [rawComplaints, parameters.dbscanEps, parameters.dbscanMinSamples]);

  const { updatedAtms, updatedClusters } = useMemo(() => {
    return calculateAtmRiskScores(rawAtms, updatedComplaints, clusters, parameters);
  }, [rawAtms, updatedComplaints, clusters, parameters]);

  // Forecast & Mule Graph
  const forecastData = useMemo(() => {
    return generateForecastData(updatedAtms, updatedComplaints.length);
  }, [updatedAtms, updatedComplaints.length]);

  const muleNetwork = useMemo(() => {
    return generateMuleNetwork(updatedAtms, updatedComplaints);
  }, [updatedAtms, updatedComplaints]);

  // Critical Alerts Count
  const criticalCount = useMemo(() => {
    return updatedAtms.filter((a) => a.riskScore >= 75).length;
  }, [updatedAtms]);

  const showToast = (msg: string) => {
    setNotificationToast(msg);
    setTimeout(() => {
      setNotificationToast(null);
    }, 4000);
  };

  // Handlers
  const handleSelectCity = (city: CityPreset) => {
    setCurrentCity(city);
    setSelectedAtm(null);
    showToast(`Switched operational zone to ${city.name}`);
  };

  const handleAddManualComplaint = (lat: number, lng: number, type: CrimeType, amount: number) => {
    const newId = `CMP-MANUAL-${Date.now()}`;
    const newComplaint: Complaint = {
      id: newId,
      ncrpAckNumber: `NCRP/${currentCity.id.toUpperCase()}/2026/${Math.floor(10000 + Math.random() * 90000)}`,
      type,
      lat,
      lng,
      amountLost: amount,
      victimName: 'Verified Direct Report',
      timestamp: new Date().toISOString(),
      hoursAgo: 0.1,
      clusterId: -1,
      isHotspot: false,
      status: 'NEW',
    };

    setComplaintsByCity((prev) => ({
      ...prev,
      [currentCity.id]: [newComplaint, ...(prev[currentCity.id] || [])],
    }));

    showToast(`New ${type} complaint logged (₹${amount.toLocaleString('en-IN')}). Recalculating spatial risk!`);
  };

  const handleSimulateSurge = () => {
    // Inject 4-5 coordinated complaints near city center
    const [cLat, cLng] = currentCity.center;
    const offset = () => (Math.random() - 0.5) * 0.015;

    const newSurgeComplaints: Complaint[] = [
      {
        id: `SURGE-${Date.now()}-1`,
        ncrpAckNumber: `NCRP/SURGE/${Math.floor(10000 + Math.random() * 90000)}`,
        type: 'Phishing',
        lat: cLat + offset(),
        lng: cLng + offset(),
        amountLost: 320000,
        victimName: 'Surge Victim A',
        timestamp: new Date().toISOString(),
        hoursAgo: 0.2,
        muleAccountId: 'mule_1',
        clusterId: 0,
        isHotspot: true,
        status: 'NEW',
      },
      {
        id: `SURGE-${Date.now()}-2`,
        ncrpAckNumber: `NCRP/SURGE/${Math.floor(10000 + Math.random() * 90000)}`,
        type: 'UPI Fraud',
        lat: cLat + offset(),
        lng: cLng + offset(),
        amountLost: 450000,
        victimName: 'Surge Victim B',
        timestamp: new Date().toISOString(),
        hoursAgo: 0.4,
        muleAccountId: 'mule_1',
        clusterId: 0,
        isHotspot: true,
        status: 'NEW',
      },
      {
        id: `SURGE-${Date.now()}-3`,
        ncrpAckNumber: `NCRP/SURGE/${Math.floor(10000 + Math.random() * 90000)}`,
        type: 'Vishing',
        lat: cLat + offset(),
        lng: cLng + offset(),
        amountLost: 280000,
        victimName: 'Surge Victim C',
        timestamp: new Date().toISOString(),
        hoursAgo: 0.6,
        muleAccountId: 'mule_2',
        clusterId: 0,
        isHotspot: true,
        status: 'NEW',
      },
      {
        id: `SURGE-${Date.now()}-4`,
        ncrpAckNumber: `NCRP/SURGE/${Math.floor(10000 + Math.random() * 90000)}`,
        type: 'OTP Scam',
        lat: cLat + offset(),
        lng: cLng + offset(),
        amountLost: 190000,
        victimName: 'Surge Victim D',
        timestamp: new Date().toISOString(),
        hoursAgo: 0.8,
        muleAccountId: 'mule_1',
        clusterId: 0,
        isHotspot: true,
        status: 'NEW',
      },
    ];

    setComplaintsByCity((prev) => ({
      ...prev,
      [currentCity.id]: [...newSurgeComplaints, ...(prev[currentCity.id] || [])],
    }));

    showToast(`🚨 Coordinated Attack Surge Injected! DBSCAN formed new hotspot cluster.`);
  };

  const handleScenarioInject = (scenario: 'phishing_wave' | 'sim_swap' | 'upi_surge' | 'night_cashout') => {
    handleSimulateSurge();
  };

  const handleResetData = () => {
    setAtmsByCity(INITIAL_ATMS);
    setComplaintsByCity(INITIAL_COMPLAINTS);
    setPatrols(INITIAL_PATROLS);
    setParameters(DEFAULT_PARAMETERS);
    setSelectedAtm(null);
    showToast('Reset all intelligence data to baseline state.');
  };

  const handleDispatchPatrolToAtm = (patrolId: string, atmId: string) => {
    setPatrols((prev) =>
      prev.map((p) => {
        if (p.id === patrolId) {
          return { ...p, currentStatus: 'EN_ROUTE', assignedAtmId: atmId };
        }
        return p;
      })
    );

    setAtmsByCity((prev) => {
      const cityAtms = prev[currentCity.id] || [];
      return {
        ...prev,
        [currentCity.id]: cityAtms.map((a) => {
          if (a.id === atmId) {
            return { ...a, assignedPatrol: patrolId };
          }
          return a;
        }),
      };
    });

    showToast(`Unit deployed to target ATM #${atmId}!`);
  };

  const handleFreezeAtm = (atmId: string) => {
    showToast(`Advisory transmitted to bank nodal officer: Withdrawal limits capped for ATM #${atmId}`);
  };

  const handleFreezeMuleAccount = (muleId: string) => {
    showToast(`Mule account #${muleId} flagged and frozen via NPCI / RBI portal.`);
  };

  return (
    <div className="min-h-screen bg-[#0A0B0D] text-[#E0E0E0] flex flex-col selection:bg-[#FF3B30] selection:text-white font-sans antialiased p-3 md:p-4 gap-4">
      {/* Top Operational Navigation Bar */}
      <Navbar
        currentCity={currentCity}
        cities={CITY_PRESETS}
        onSelectCity={handleSelectCity}
        onOpenParams={() => setIsParamsModalOpen(true)}
        onOpenBriefing={() => setIsBriefingModalOpen(true)}
        onOpenSearchThreats={() => setIsThreatRadarModalOpen(true)}
        onOpenMapsPatrol={() => {
          setMapsTargetAtm(selectedAtm);
          setIsMapsModalOpen(true);
        }}
        onSimulateSurge={handleSimulateSurge}
        onResetData={handleResetData}
        criticalCount={criticalCount}
        totalComplaints={updatedComplaints.length}
        activeView={activeView}
        onChangeView={setActiveView}
      />

      {/* Real-time Notification Banner */}
      {notificationToast && (
        <div className="fixed bottom-5 right-5 z-[9999] bg-[#15171C] border border-[#FF3B30]/60 text-[#E0E0E0] px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-xs font-mono font-bold animate-bounce backdrop-blur-md">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF3B30] shadow-[0_0_10px_#FF3B30] animate-ping" />
          <span>{notificationToast}</span>
          <button
            onClick={() => setNotificationToast(null)}
            className="text-[#8E9299] hover:text-white ml-2 text-sm"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main View Container */}
      <main className="flex-1 w-full flex flex-col gap-4 min-h-0">
        {/* VIEW 1: TACTICAL GEOSPATIAL MAP */}
        {activeView === 'map' && (
          <div className="space-y-4 flex-1 flex flex-col">
            {/* Quick Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#15171C] p-3 rounded-xl border border-[#2A2D35] text-xs">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                  <span className="font-mono font-bold text-white uppercase">
                    SECTOR: {currentCity.name}
                  </span>
                </div>
                <span className="text-[#2A2D35]">|</span>
                <span className="text-[#8E9299] font-mono text-[11px]">
                  MONITORED ATMS: <strong className="text-white">{updatedAtms.length}</strong> (
                  <span className="text-[#FF3B30] font-bold">{criticalCount} CRITICAL</span>)
                </span>
                <span className="text-[#2A2D35]">|</span>
                <span className="text-[#8E9299] font-mono text-[11px]">
                  NCRP FEEDS: <strong className="text-white">{updatedComplaints.length}</strong> (
                  <span className="text-amber-400 font-bold">{clusters.length} CLUSTER RINGS</span>)
                </span>
              </div>

              <div className="text-[10px] font-mono text-[#8E9299] uppercase tracking-wider">
                ENGINE: DBSCAN (ε={parameters.dbscanEps * 1000}M) // KDE DECAY (τ={parameters.timeDecayHalfLifeHours}H)
              </div>
            </div>

            {/* Map & Inspector Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1 min-h-[560px]">
              {/* Map */}
              <div className={selectedAtm ? 'lg:col-span-2' : 'lg:col-span-3'}>
                <GeospatialMap
                  atms={updatedAtms}
                  complaints={updatedComplaints}
                  clusters={updatedClusters}
                  patrols={patrols}
                  center={currentCity.center}
                  zoom={currentCity.zoom}
                  selectedAtm={selectedAtm}
                  onSelectAtm={setSelectedAtm}
                  onAddManualComplaint={handleAddManualComplaint}
                  onDispatchPatrol={(atmId) => {
                    const targetAtm = updatedAtms.find((a) => a.id === atmId);
                    if (targetAtm) {
                      setSelectedAtm(targetAtm);
                    }
                  }}
                />
              </div>

              {/* ATM Details Inspector Drawer */}
              {selectedAtm && (
                <div className="lg:col-span-1">
                  <AtmDetailsPanel
                    atm={selectedAtm}
                    complaints={updatedComplaints}
                    onClose={() => setSelectedAtm(null)}
                    onDispatch={(atmId) => {
                      handleDispatchPatrolToAtm(patrols[0]?.id || 'PATROL-UNIT-01', atmId);
                    }}
                    onFreezeAtm={handleFreezeAtm}
                    onOpenMapsPatrol={(atm) => {
                      setMapsTargetAtm(atm);
                      setIsMapsModalOpen(true);
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 2: 24-HOUR WITHDRAWAL FORECASTING & ANALYTICS */}
        {activeView === 'analytics' && (
          <PredictiveAnalyticsView
            forecastData={forecastData}
            atms={updatedAtms}
            complaints={updatedComplaints}
            clusters={updatedClusters}
          />
        )}

        {/* VIEW 3: NEO4J MULE NETWORK GRAPH */}
        {activeView === 'mule_graph' && (
          <MuleNetworkGraph
            network={muleNetwork}
            onFreezeMuleAccount={handleFreezeMuleAccount}
          />
        )}

        {/* VIEW 4: POLICE PATROL DISPATCH CONSOLE */}
        {activeView === 'dispatch' && (
          <DispatchConsole
            atms={updatedAtms}
            patrols={patrols}
            complaints={updatedComplaints}
            onDispatchPatrolToAtm={handleDispatchPatrolToAtm}
            onSelectAtm={(atm) => {
              setSelectedAtm(atm);
              setActiveView('map');
            }}
          />
        )}
      </main>

      {/* High Density Telemetry Bottom KPI Footer */}
      <footer className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mt-auto">
        <div className="bg-[#15171C] border border-[#2A2D35] p-3 md:p-4 rounded-xl flex flex-col justify-center">
          <div className="text-[10px] text-[#8E9299] uppercase font-bold tracking-widest mb-1">
            Total Complaints (Ingested)
          </div>
          <div className="text-xl md:text-2xl font-mono text-white font-bold">
            {updatedComplaints.length.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="bg-[#15171C] border border-[#2A2D35] p-3 md:p-4 rounded-xl flex flex-col justify-center">
          <div className="text-[10px] text-[#8E9299] uppercase font-bold tracking-widest mb-1">
            Active Hotspots (DBSCAN)
          </div>
          <div className="text-xl md:text-2xl font-mono text-[#FF3B30] font-bold">
            {clusters.length} Rings <span className="text-xs text-[#8E9299]">({criticalCount} Peak)</span>
          </div>
        </div>

        <div className="bg-[#15171C] border border-[#2A2D35] p-3 md:p-4 rounded-xl flex flex-col justify-center">
          <div className="text-[10px] text-[#8E9299] uppercase font-bold tracking-widest mb-1">
            Predicted Risk Variance
          </div>
          <div className="text-xl md:text-2xl font-mono text-cyan-400 font-bold">
            +{(parameters.dbscanEps * 4.2).toFixed(1)}%
          </div>
        </div>

        <div className="bg-[#15171C] border border-[#2A2D35] p-3 md:p-4 rounded-xl flex flex-col justify-center border-dashed">
          <div className="text-[10px] text-[#8E9299] uppercase font-bold tracking-widest mb-1">
            ML Confidence Score
          </div>
          <div className="flex items-end gap-2">
            <span className="text-xl md:text-2xl font-mono text-white font-bold">94.8</span>
            <span className="text-[10px] font-mono text-green-500 font-bold mb-1">HIGH PRECISION</span>
          </div>
        </div>
      </footer>

      {/* ML Parameters Modal */}
      <SimulationControlModal
        isOpen={isParamsModalOpen}
        onClose={() => setIsParamsModalOpen(false)}
        parameters={parameters}
        onUpdateParameters={setParameters}
        onResetParameters={() => setParameters(DEFAULT_PARAMETERS)}
        onInjectScenario={handleScenarioInject}
      />

      {/* Tactical Police Intelligence Dossier Modal */}
      <PoliceBriefingModal
        isOpen={isBriefingModalOpen}
        onClose={() => setIsBriefingModalOpen(false)}
        city={currentCity}
        atms={updatedAtms}
        complaints={updatedComplaints}
        clusters={updatedClusters}
      />

      {/* Google Maps Grounding: Tactical Police & Infrastructure Radar */}
      <GoogleMapsPatrolFinderModal
        isOpen={isMapsModalOpen}
        onClose={() => {
          setIsMapsModalOpen(false);
          setMapsTargetAtm(null);
        }}
        targetAtm={mapsTargetAtm}
        currentCity={currentCity}
      />

      {/* Google Search Grounding: Live Cyber Threat & NCRP Intel Radar */}
      <LiveThreatRadarModal
        isOpen={isThreatRadarModalOpen}
        onClose={() => setIsThreatRadarModalOpen(false)}
        currentCity={currentCity}
      />
    </div>
  );
}
