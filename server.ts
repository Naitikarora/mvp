import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "5mb" }));

  // API Route: Health Check
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      hasGeminiKey: !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY",
    });
  });

  // API Route: ATM Tactical Forensic Investigation
  app.post("/api/ai/investigate-atm", async (req, res) => {
    try {
      const { atm, nearbyComplaints } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          success: true,
          analysis: `[HEURISTIC FORENSIC REPORT]
• Target: ${atm?.bank || "ATM"} (${atm?.name || "Terminal"})
• Risk Score: ${atm?.riskScore || 0}% (${atm?.riskCategory || "ELEVATED"})
• Modus Operandi: Coordinated cybercrime syndicate cashout window estimated between ${atm?.predictedSurgeTime || "01:00 - 04:00 AM"}.
• High-Risk Indicators: ${nearbyComplaints?.length || 0} recent NCRP complaints logged within spatial radius totaling ₹${((atm?.predictedSurgeAmount || 0) / 100000).toFixed(2)} Lakh.
• Actionable Recommendation: Immediate PCR beat patrol stationing and automated request to bank nodal officers to restrict high-volume cardless withdrawals.`,
          isFallback: true,
        });
      }

      const prompt = `You are the Tactical Cybercrime Lead at the Indian Cyber Crime Coordination Centre (I4C).
Analyze this high-risk ATM target based on real-time National Cyber Crime Reporting Portal (NCRP) data and DBSCAN clustering.

ATM Details:
- Name: ${atm.name}
- Bank: ${atm.bank}
- Risk Score: ${atm.riskScore}% (${atm.riskCategory})
- Predicted Surge Window: ${atm.predictedSurgeTime}
- Predicted Surge Loss: ₹${atm.predictedSurgeAmount}
- CCTV Status: ${atm.cctvStatus}
- Address: ${atm.address}
- Nearby Correlated Complaints: ${JSON.stringify(nearbyComplaints || [])}

Provide a concise, high-density tactical intelligence report with:
1. Threat Level & Syndicate Pattern (Phishing, SIM Swap, Mule Ring, etc.)
2. Tactical Interception Window & Modus Operandi
3. Immediate Field Patrol Actions & Bank Nodal Directives. Keep it high-density, professional, and military/cyber-cell formatted.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
      });

      res.json({
        success: true,
        analysis: response.text,
        isFallback: false,
      });
    } catch (error: any) {
      console.error("AI investigation error:", error);
      res.status(500).json({ error: error.message || "Failed to generate AI analysis" });
    }
  });

  // API Route: Mule Syndicate AML Intelligence
  app.post("/api/ai/mule-syndicate-analysis", async (req, res) => {
    try {
      const { nodes, links } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          success: true,
          analysis: `[AML FORENSIC MULE REPORT]
• Identified Mule Accounts: ${nodes?.filter((n: any) => n.type === 'MULE_ACCOUNT').length || 0} active nodes
• Flow Topology: Multi-hop aggregation to Layer-2 wallets before physical ATM dispersion.
• Recommended Directive: Transmit automated Section 91 CrPC notice to NPCI and beneficiary banks to freeze accounts immediately.`,
          isFallback: true,
        });
      }

      const prompt = `You are a Senior Financial Intelligence & AML Forensics Expert.
Analyze this multi-hop mule account network graph used in cyber fraud cash-outs:
Nodes: ${JSON.stringify(nodes?.slice(0, 15) || [])}
Links: ${JSON.stringify(links?.slice(0, 15) || [])}

Generate a concise, tactical Anti-Money Laundering (AML) summary including:
1. Money Trail Topology (Victim -> Mule -> Aggregator -> Cashout ATM)
2. High-Risk Beneficiary Mule Identifiers
3. Urgent Preventive Directives (NPCI / RBI / Police Cyber Cell).`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
      });

      res.json({
        success: true,
        analysis: response.text,
        isFallback: false,
      });
    } catch (error: any) {
      console.error("AI mule analysis error:", error);
      res.status(500).json({ error: error.message || "Failed to generate AML analysis" });
    }
  });

  // API Route: Police Briefing Dossier Generator
  app.post("/api/ai/generate-tactical-briefing", async (req, res) => {
    try {
      const { city, atms, totalLoss, clusterCount } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          success: true,
          briefing: `[OFFICIAL CYBER PATROL DIRECTIVE - ${city?.name || "CITY"}]
1. SITUATION: ${clusterCount} active cybercrime syndicates identified funneling ₹${((totalLoss || 0) / 100000).toFixed(2)} Lakh toward cashout ATMs.
2. HOTSPOT TARGETS: Top ${atms?.slice(0, 3).map((a: any) => a.name).join(", ")} flagged for nocturnal cashouts (01:00-04:00 AM).
3. DIRECTIVE: Mobilize PCR beat vehicles to high-risk ATMs and notify bank nodal officers.`,
          isFallback: true,
        });
      }

      const prompt = `Generate a tactical police briefing directive for Law Enforcement and Cyber Crime Units in ${city?.name}:
- Active Syndicates: ${clusterCount} DBSCAN clusters
- Cumulative Loss: ₹${totalLoss}
- High-Risk ATMs: ${JSON.stringify(atms?.slice(0, 5) || [])}

Format as a formal Police Command Directive with Executive Summary, Priority Interception Zones, and Beat Patrol Orders.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
      });

      res.json({
        success: true,
        briefing: response.text,
        isFallback: false,
      });
    } catch (error: any) {
      console.error("AI briefing error:", error);
      res.status(500).json({ error: error.message || "Failed to generate briefing" });
    }
  });

  // API Route: Maps Grounding - Tactical Police & Bank Infrastructure Finder
  app.post("/api/ai/maps-grounding-patrol", async (req, res) => {
    try {
      const { lat, lng, targetName, city } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          success: true,
          text: `[OFFLINE SIMULATION - MAPS INFRASTRUCTURE]
• Nearest Police Stations to ${targetName || "Target"}: Local Police Station (0.8 km), Cyber Crime Police Station (2.4 km).
• Surrounding Critical Infrastructure: SBI Regional Branch, HDFC 24/7 Kiosk, Axis Bank Currency Chest.
• Tactical Advice: Establish immediate perimeter intercept cordon at main intersection.`,
          groundingChunks: [
            {
              maps: {
                title: `${city || "Local"} Cyber Police Station`,
                uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((city || "Mumbai") + " Cyber Police Station")}`,
              },
            },
            {
              maps: {
                title: `${city || "Local"} Police Commissionerate PCR Unit`,
                uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((city || "Mumbai") + " Police Station")}`,
              },
            },
          ],
          isFallback: true,
        });
      }

      const prompt = `You are a Police Dispatch & Tactical Urban Security Specialist.
Search and list real-world Police Stations, Cyber Crime Cells, Law Enforcement Outposts, and major 24/7 Bank Branches surrounding this location in ${city || "India"}:
- Target Location: ${targetName || "ATM Kiosk / Financial Target"}
- Coordinates: Latitude ${lat}, Longitude ${lng}

Provide:
1. Exact surrounding Police Stations and Cyber Crime units with their strategic proximity for tactical PCR dispatch.
2. 24/7 Bank branches & financial institutions nearby that may be secondary cashout targets or coordination points.
3. Rapid tactical interception recommendations for patrol units.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          tools: [{ googleMaps: {} }],
          toolConfig: {
            retrievalConfig: {
              latLng: {
                latitude: Number(lat) || 19.076,
                longitude: Number(lng) || 72.8777,
              },
            },
          },
        },
      });

      const groundingChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

      res.json({
        success: true,
        text: response.text,
        groundingChunks,
        isFallback: false,
      });
    } catch (error: any) {
      console.error("Maps Grounding Error:", error);
      res.status(500).json({ error: error.message || "Failed to query Google Maps Grounding" });
    }
  });

  // API Route: Search Grounding - Live Cyber Threat Intel & NCRP Modus Operandi
  app.post("/api/ai/search-grounding-threats", async (req, res) => {
    try {
      const { city, topic } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          success: true,
          text: `[OFFLINE SIMULATION - THREAT RADAR]
• Region: ${city || "National"}
• Active Modus Operandi: Surge in cardless ATM withdrawals triggered via OTP phishing and WhatsApp APK malware.
• Recent Enforcement Action: Multiple mule bank accounts frozen by State Cyber Police under Section 91 CrPC.
• Priority Advisory: High nocturnal monitoring between 01:00 AM and 04:30 AM recommended for all retail ATM kiosks.`,
          groundingChunks: [
            {
              web: {
                title: "National Cyber Crime Reporting Portal (NCRP) Official",
                uri: "https://cybercrime.gov.in",
              },
            },
            {
              web: {
                title: "Indian Cyber Crime Coordination Centre (I4C) Advisories",
                uri: "https://i4c.mha.gov.in",
              },
            },
          ],
          isFallback: true,
        });
      }

      const queryTopic = topic || "cybercrime ATM cashout fraud mule accounts UPI phishing";
      const prompt = `You are the Lead Intelligence Analyst at the Indian Cyber Crime Coordination Centre (I4C).
Search for the latest real-world cybercrime news, police alerts, NCRP reports, ATM cash-out fraud cases, UPI scams, and mule account busts in or around ${city || "India"} (${queryTopic}).

Provide a structured, high-density tactical brief with:
1. Recent Cyber Threat Wave & Active Modus Operandi in ${city || "India"}
2. Identified Gangs, Mule Networks, or High-Risk Methods (e.g. Card Cloning, SIM Swapping, UPI QR, Deepfake)
3. Directives for Law Enforcement & Banking Security Teams. Include verified details found in recent reports.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const groundingChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

      res.json({
        success: true,
        text: response.text,
        groundingChunks,
        isFallback: false,
      });
    } catch (error: any) {
      console.error("Search Grounding Error:", error);
      res.status(500).json({ error: error.message || "Failed to query Google Search Grounding" });
    }
  });

  // Vite middleware for development vs Production Static serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CASH TRACE Server running on http://localhost:${PORT}`);
  });
}

startServer();
