import { ATM, Complaint, ClusterInfo, ModelParameters, ForecastPoint, MuleNode, MuleLink, CrimeType } from '../types';

/**
 * Calculates distance in kilometers between two lat/lng coordinates (Haversine formula).
 */
export function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * DBSCAN Clustering Algorithm implementation in TypeScript for 2D spatial coordinates.
 */
export function runDbscan(
  complaints: Complaint[],
  epsKm: number = 0.8,
  minSamples: number = 3
): { updatedComplaints: Complaint[]; clusters: ClusterInfo[] } {
  let clusterIdCounter = 0;
  const visited = new Set<string>();
  const clustered = new Set<string>();
  const pointClusterMap = new Map<string, number>();

  const getNeighbors = (p: Complaint): Complaint[] => {
    return complaints.filter((other) => {
      const dist = getDistanceKm(p.lat, p.lng, other.lat, other.lng);
      return dist <= epsKm;
    });
  };

  for (const p of complaints) {
    if (visited.has(p.id)) continue;
    visited.add(p.id);

    const neighbors = getNeighbors(p);

    if (neighbors.length < minSamples) {
      // Mark as noise (-1) for now
      pointClusterMap.set(p.id, -1);
    } else {
      // Expand cluster
      const currentClusterId = clusterIdCounter++;
      pointClusterMap.set(p.id, currentClusterId);
      clustered.add(p.id);

      const queue = [...neighbors.filter((n) => n.id !== p.id)];
      let i = 0;
      while (i < queue.length) {
        const neighbor = queue[i++];
        if (!visited.has(neighbor.id)) {
          visited.add(neighbor.id);
          const neighborNeighbors = getNeighbors(neighbor);
          if (neighborNeighbors.length >= minSamples) {
            for (const nn of neighborNeighbors) {
              if (!queue.some((q) => q.id === nn.id) && !visited.has(nn.id)) {
                queue.push(nn);
              }
            }
          }
        }
        if (!clustered.has(neighbor.id)) {
          pointClusterMap.set(neighbor.id, currentClusterId);
          clustered.add(neighbor.id);
        }
      }
    }
  }

  // Update complaints
  const updatedComplaints = complaints.map((c) => {
    const cid = pointClusterMap.has(c.id) ? pointClusterMap.get(c.id)! : -1;
    return {
      ...c,
      clusterId: cid,
      isHotspot: cid !== -1,
    };
  });

  // Aggregate cluster info
  const clusterGroups = new Map<number, Complaint[]>();
  for (const c of updatedComplaints) {
    if (c.clusterId !== -1) {
      const list = clusterGroups.get(c.clusterId) || [];
      list.push(c);
      clusterGroups.set(c.clusterId, list);
    }
  }

  const clusters: ClusterInfo[] = [];
  clusterGroups.forEach((group, cid) => {
    const totalAmountLost = group.reduce((sum, item) => sum + item.amountLost, 0);
    const centerLat = group.reduce((sum, item) => sum + item.lat, 0) / group.length;
    const centerLng = group.reduce((sum, item) => sum + item.lng, 0) / group.length;

    // Find radius in meters
    let maxDistKm = 0.3;
    group.forEach((item) => {
      const d = getDistanceKm(centerLat, centerLng, item.lat, item.lng);
      if (d > maxDistKm) maxDistKm = d;
    });

    // Primary crime type
    const crimeCounts: Record<string, number> = {};
    group.forEach((item) => {
      crimeCounts[item.type] = (crimeCounts[item.type] || 0) + 1;
    });
    let topCrime: CrimeType = group[0].type;
    let maxCount = 0;
    Object.entries(crimeCounts).forEach(([ctype, count]) => {
      if (count > maxCount) {
        maxCount = count;
        topCrime = ctype as CrimeType;
      }
    });

    const threatLevel: 'CRITICAL' | 'HIGH' | 'ELEVATED' =
      group.length >= 6 || totalAmountLost > 800000 ? 'CRITICAL' : group.length >= 4 ? 'HIGH' : 'ELEVATED';

    clusters.push({
      id: cid,
      label: `Hotspot Zone #${cid + 1} (${topCrime})`,
      complaintCount: group.length,
      totalAmountLost,
      centerLat,
      centerLng,
      radiusMeters: Math.max(350, Math.round(maxDistKm * 1000 * 1.2)),
      primaryCrimeType: topCrime,
      affectedAtms: [],
      threatLevel,
      detectedTime: 'Live Active Cluster',
    });
  });

  return { updatedComplaints, clusters };
}

/**
 * Calculates dynamic risk scores for ATMs using Kernel Density & Temporal Decay.
 */
export function calculateAtmRiskScores(
  atms: ATM[],
  complaints: Complaint[],
  clusters: ClusterInfo[],
  params: ModelParameters
): { updatedAtms: ATM[]; updatedClusters: ClusterInfo[] } {
  const updatedClusters = [...clusters];

  const updatedAtms = atms.map((atm) => {
    let rawScore = 0;
    let nearbyComplaintsCount = 0;
    let totalLossInRadius = 0;
    let nearestClusterId: number | null = null;
    let minClusterDist = Infinity;

    // Check cluster proximity
    clusters.forEach((cl) => {
      const dist = getDistanceKm(atm.lat, atm.lng, cl.centerLat, cl.centerLng);
      const clRadiusKm = cl.radiusMeters / 1000;
      if (dist <= clRadiusKm * 1.3) {
        if (dist < minClusterDist) {
          minClusterDist = dist;
          nearestClusterId = cl.id;
        }
      }
    });

    complaints.forEach((c) => {
      const dist = getDistanceKm(atm.lat, atm.lng, c.lat, c.lng);

      if (dist <= params.riskRadiusKm) {
        nearbyComplaintsCount++;
        totalLossInRadius += c.amountLost;

        // Temporal Decay: weight decreases with age
        // Half-life decay: w_time = 0.5 ^ (hoursAgo / halfLife)
        const temporalWeight = Math.pow(0.5, c.hoursAgo / params.timeDecayHalfLifeHours);

        // Spatial Gaussian Kernel: w_space = exp(- (dist^2) / (2 * sigma^2))
        const sigma = params.riskRadiusKm / 2;
        const spatialWeight = Math.exp(-Math.pow(dist, 2) / (2 * Math.pow(sigma, 2)));

        // Amount impact factor (log scale)
        const amountFactor = Math.log10(Math.max(1000, c.amountLost)) / 5; // ~0.6 to 1.4

        // Hotspot cluster multiplier
        const clusterMultiplier = c.isHotspot ? 1.6 : 1.0;

        const singleScore =
          (params.complaintWeight * 12 + params.amountWeight * amountFactor * 8) *
          temporalWeight *
          spatialWeight *
          clusterMultiplier;

        rawScore += singleScore;
      }
    });

    // Offline CCTV penalty / risk multiplier
    if (atm.cctvStatus === 'OFFLINE') {
      rawScore *= 1.35;
    } else if (atm.cctvStatus === 'DEGRADED') {
      rawScore *= 1.15;
    }

    // High cash reserves slightly increase cash-out attractiveness for perpetrators
    if (atm.cashLevelPercentage > 80) {
      rawScore *= 1.1;
    }

    // Bound and normalize to 0 - 100
    const finalRiskScore = Math.min(100, Math.max(2, Math.round(rawScore)));

    let riskCategory: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW' = 'LOW';
    if (finalRiskScore >= 75) {
      riskCategory = 'CRITICAL';
    } else if (finalRiskScore >= 50) {
      riskCategory = 'HIGH';
    } else if (finalRiskScore >= 25) {
      riskCategory = 'MODERATE';
    }

    // Time surge prediction based on risk
    let predictedSurgeTime = '02:00 - 04:30 AM';
    if (finalRiskScore > 75) {
      predictedSurgeTime = 'IMMINENT (Within 90 mins)';
    } else if (finalRiskScore > 50) {
      predictedSurgeTime = 'Tonight (23:00 - 02:30)';
    }

    const predictedSurgeAmount = Math.round((finalRiskScore / 100) * 850000 + 50000);

    return {
      ...atm,
      riskScore: finalRiskScore,
      riskCategory,
      nearbyComplaintsCount,
      totalLossInRadius,
      clusterId: nearestClusterId,
      predictedSurgeTime,
      predictedSurgeAmount,
    };
  });

  // Assign affected ATMs to clusters
  updatedClusters.forEach((cl) => {
    cl.affectedAtms = updatedAtms
      .filter((a) => a.clusterId === cl.id || getDistanceKm(a.lat, a.lng, cl.centerLat, cl.centerLng) <= cl.radiusMeters / 1000)
      .map((a) => a.id);
  });

  return { updatedAtms, updatedClusters };
}

/**
 * Generates 24-hour predictive cash withdrawal forecast with confidence bands and anomaly alerts.
 */
export function generateForecastData(atms: ATM[], activeComplaintsCount: number): ForecastPoint[] {
  const currentHour = new Date().getHours();
  const highRiskCount = atms.filter((a) => a.riskScore >= 50).length;

  const points: ForecastPoint[] = [];

  for (let i = 0; i < 24; i++) {
    const h = (currentHour + i) % 24;
    const hourLabel = `${h.toString().padStart(2, '0')}:00`;

    // Typical baseline ATM withdrawal pattern (diurnal cycle: peak lunch 13-14, evening 18-20, low night 02-05)
    let diurnalMultiplier = 0.3;
    if (h >= 10 && h <= 14) diurnalMultiplier = 0.85;
    else if (h >= 17 && h <= 21) diurnalMultiplier = 0.95;
    else if (h >= 22 || h <= 1) diurnalMultiplier = 0.5;
    else if (h >= 2 && h <= 5) diurnalMultiplier = 0.18; // normal night is low

    const base = Math.round(15 + diurnalMultiplier * 45);

    // Cybercrime Cash-out anomaly: fraudulent mule cash-outs predominantly strike in late night / early morning (01:00-04:00) or immediate post-surge hours
    let crimeSpike = 0;
    let isAnomaly = false;

    if (h >= 1 && h <= 4) {
      // High nocturnal cash-out anomaly
      crimeSpike = Math.round(highRiskCount * 4.2 + (activeComplaintsCount / 12) * 5);
      if (highRiskCount > 2) isAnomaly = true;
    } else if (h >= 23 || h === 0) {
      crimeSpike = Math.round(highRiskCount * 2.5);
    } else {
      crimeSpike = Math.round(highRiskCount * 1.1);
    }

    const predicted = base + crimeSpike;
    const uncertainty = Math.round(predicted * 0.18 + 4);
    const upperConfidence = predicted + uncertainty;
    const lowerConfidence = Math.max(2, predicted - uncertainty);

    // Complaint volume estimation for that hour
    const complaintVolume = Math.max(1, Math.round((Math.sin((h / 24) * Math.PI * 2) + 1.2) * (activeComplaintsCount / 15) + (isAnomaly ? 6 : 1)));

    const riskIndex = Math.min(100, Math.round((crimeSpike / (base + 1)) * 100 + (isAnomaly ? 45 : 10)));

    points.push({
      hour: hourLabel,
      hourNum: h,
      predictedWithdrawals: predicted,
      baselineWithdrawals: base,
      upperConfidence,
      lowerConfidence,
      complaintVolume,
      isAnomaly,
      riskIndex,
    });
  }

  return points;
}

/**
 * Builds mule account network graph for forensic investigation.
 */
export function generateMuleNetwork(atms: ATM[], complaints: Complaint[]): { nodes: MuleNode[]; links: MuleLink[] } {
  const topComplaints = complaints.slice(0, 10);
  const targetAtms = atms.filter((a) => a.riskScore >= 40).slice(0, 4);

  const nodes: MuleNode[] = [];
  const links: MuleLink[] = [];

  // 1. Victims
  topComplaints.slice(0, 6).forEach((c, idx) => {
    const victimNodeId = `victim_${c.id}`;
    nodes.push({
      id: victimNodeId,
      label: `Victim: ${c.victimName}`,
      type: 'VICTIM',
      amount: c.amountLost,
    });

    const complaintNodeId = `comp_${c.id}`;
    nodes.push({
      id: complaintNodeId,
      label: `NCRP ${c.ncrpAckNumber} (${c.type})`,
      type: 'COMPLAINT',
      amount: c.amountLost,
    });

    links.push({
      source: victimNodeId,
      target: complaintNodeId,
      amount: c.amountLost,
      timestamp: c.timestamp,
      status: 'FLAGGED',
    });
  });

  // 2. Mule Accounts (Layer 1)
  const muleAccs = [
    { id: 'mule_1', label: 'Mule Acc #88219 (SBI)', bank: 'SBI', risk: 94 },
    { id: 'mule_2', label: 'Mule Acc #44102 (Paytm/Kotak)', bank: 'Kotak', risk: 88 },
    { id: 'mule_3', label: 'Mule Acc #90341 (Yes Bank)', bank: 'Yes Bank', risk: 92 },
  ];

  muleAccs.forEach((m) => {
    nodes.push({
      id: m.id,
      label: m.label,
      type: 'MULE_ACCOUNT',
      bank: m.bank,
      risk: m.risk,
    });
  });

  // Link complaints to mules
  nodes.filter((n) => n.type === 'COMPLAINT').forEach((cn, idx) => {
    const targetMule = muleAccs[idx % muleAccs.length];
    links.push({
      source: cn.id,
      target: targetMule.id,
      amount: cn.amount || 45000,
      timestamp: 'Immediate Layering',
      status: 'FLAGGED',
    });
  });

  // 3. Transfer Layer (Layer 2)
  const transferLayerNode: MuleNode = {
    id: 'layer_aggregator',
    label: 'Fast P2P Aggregator Wallet',
    type: 'TRANSFER_LAYER',
    risk: 98,
  };
  nodes.push(transferLayerNode);

  muleAccs.forEach((m) => {
    links.push({
      source: m.id,
      target: transferLayerNode.id,
      amount: 120000,
      timestamp: 'T+12 mins',
      status: 'FLAGGED',
    });
  });

  // 4. Target Cashout ATMs
  targetAtms.forEach((atm) => {
    const atmNodeId = `atm_node_${atm.id}`;
    nodes.push({
      id: atmNodeId,
      label: `${atm.bank} ATM (${atm.name})`,
      type: 'ATM',
      bank: atm.bank,
      risk: atm.riskScore,
      lat: atm.lat,
      lng: atm.lng,
    });

    links.push({
      source: transferLayerNode.id,
      target: atmNodeId,
      amount: atm.predictedSurgeAmount,
      timestamp: 'Predicted Cashout Target',
      status: atm.riskScore > 75 ? 'FLAGGED' : 'COMPLETED',
    });
  });

  return { nodes, links };
}
