export type CrimeType =
  | 'UPI Fraud'
  | 'Phishing'
  | 'Vishing'
  | 'OTP Scam'
  | 'SIM Swap'
  | 'Loan App Scam'
  | 'Card Cloning';

export type BankName =
  | 'SBI'
  | 'HDFC'
  | 'ICICI'
  | 'PNB'
  | 'Axis Bank'
  | 'Bank of Baroda'
  | 'Kotak Mahindra';

export interface ATM {
  id: string;
  name: string;
  bank: BankName;
  lat: number;
  lng: number;
  address: string;
  riskScore: number; // 0 - 100
  riskCategory: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';
  cctvStatus: 'ACTIVE' | 'OFFLINE' | 'DEGRADED';
  cashLevelPercentage: number;
  lastWithdrawalTime: string;
  predictedSurgeTime: string;
  predictedSurgeAmount: number; // in INR
  nearbyComplaintsCount: number;
  totalLossInRadius: number; // in INR
  clusterId: number | null;
  assignedPatrol?: string;
  notes?: string;
}

export interface Complaint {
  id: string;
  ncrpAckNumber: string;
  type: CrimeType;
  lat: number;
  lng: number;
  amountLost: number; // in INR
  victimName: string;
  timestamp: string; // ISO string
  hoursAgo: number;
  muleAccountId?: string;
  clusterId: number; // -1 for noise / outlier
  isHotspot: boolean;
  status: 'NEW' | 'VERIFIED' | 'INVESTIGATING' | 'FROZEN';
  suspectAtmId?: string;
}

export interface ClusterInfo {
  id: number;
  label: string;
  complaintCount: number;
  totalAmountLost: number;
  centerLat: number;
  centerLng: number;
  radiusMeters: number;
  primaryCrimeType: CrimeType;
  affectedAtms: string[];
  threatLevel: 'CRITICAL' | 'HIGH' | 'ELEVATED';
  detectedTime: string;
}

export interface PatrolUnit {
  id: string;
  callSign: string;
  officerInCharge: string;
  vehicleType: 'PCR Van' | 'Quick Response Bike' | 'Interceptor' | 'Cyber Patrol Team';
  currentStatus: 'AVAILABLE' | 'EN_ROUTE' | 'ON_SCENE' | 'BUSY';
  assignedAtmId?: string;
  lat: number;
  lng: number;
  etaMinutes?: number;
}

export interface ForecastPoint {
  hour: string; // e.g. "00:00", "01:00"
  hourNum: number;
  predictedWithdrawals: number;
  baselineWithdrawals: number;
  upperConfidence: number;
  lowerConfidence: number;
  complaintVolume: number;
  isAnomaly: boolean;
  riskIndex: number;
}

export interface MuleNode {
  id: string;
  label: string;
  type: 'VICTIM' | 'COMPLAINT' | 'MULE_ACCOUNT' | 'TRANSFER_LAYER' | 'ATM';
  bank?: string;
  amount?: number;
  lat?: number;
  lng?: number;
  risk?: number;
  x?: number;
  y?: number;
}

export interface MuleLink {
  source: string;
  target: string;
  amount: number;
  timestamp: string;
  status: 'FLAGGED' | 'COMPLETED' | 'BLOCKED';
}

export interface CityPreset {
  id: string;
  name: string;
  state: string;
  center: [number, number];
  zoom: number;
  description: string;
}

export interface ModelParameters {
  dbscanEps: number; // clustering radius in degrees (~0.005 is ~500m)
  dbscanMinSamples: number;
  timeDecayHalfLifeHours: number; // half-life for temporal decay
  riskRadiusKm: number; // evaluation radius around ATM
  complaintWeight: number;
  amountWeight: number;
  muleAccountWeight: number;
  riskThreshold: number; // threshold for HIGH / CRITICAL alerts
}
