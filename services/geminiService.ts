import { Asset } from '../types';
import { storageService } from './storageService';
import { GoogleGenAI } from "@google/genai";

// Fallback for Local Dev only if env var exists
const getLocalAiClient = () => {
  // Check for standard node env var as per guidelines
  const apiKey = process.env.API_KEY;
  if (apiKey) {
    return new GoogleGenAI({ apiKey });
  }
  return null;
};

// Helper to check connectivity
const checkOnline = () => {
  if (!navigator.onLine) {
    throw new Error("OFFLINE_MODE");
  }
};

export const analyzeAssetsWithGemini = async (assets: Asset[], userQuery: string) => {
  try {
    checkOnline();
    
    // Context Prep
    const simplifiedAssets = assets.map(a => ({
      id: a.id,
      name: a.name,
      dept: a.department,
      cost: a.cost,
      status: a.status,
      cond: a.condition,
      loc: a.location,
      block: a.block,
      staff: a.assignedTo
    }));

    const dataContext = JSON.stringify(simplifiedAssets);

    const prompt = `
      You are an expert Asset Manager for Valley View University (VVU).
      Data: ${dataContext}
      Query: "${userQuery}"
      
      Instructions:
      1. Answer accurately based on the data.
      2. Format response in Markdown.
      3. Use **Markdown Tables** for any list of assets, cost breakdowns, or comparisons.
      4. Be professional and decisive.
    `;

    // Try GAS Server Proxy first
    const response = await storageService.analyzeAI(prompt);
    
    // If GAS returns the Dev Mode message, try local fallback
    if (response === "AI is running in Local Dev Mode. Deploy to GAS to use Server Proxy.") {
        const localAi = getLocalAiClient();
        if (localAi) {
             const res = await localAi.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: prompt,
            });
            return res.text;
        } else {
            return `### Local Mode Detected
The app is running on Local Host, but no API Key was found. 

**To use AI features locally:**
1. Create a \`.env\` file in your project root.
2. Add the line: \`API_KEY=your_gemini_api_key\`
3. Restart the server.`;
        }
    }

    return response;

  } catch (error: any) {
    if (error.message === "OFFLINE_MODE") {
      return "**Offline Mode Active:** AI unavailable.";
    }
    console.error("Gemini Error:", error);
    return "Error analyzing data. Ensure API Key is set in Script Properties (if on GAS) or .env (if Local).";
  }
};

export const generateInventoryReport = async (assets: Asset[]) => {
    return analyzeAssetsWithGemini(assets, "Generate a comprehensive executive summary of the current inventory status, highlighting high-value departments, aging assets needing replacement, and total valuation. Present key figures in a summary table.");
};

export const generateStructuralReport = async (assets: Asset[]) => {
  return analyzeAssetsWithGemini(assets, `
    Generate a structural facilities report.
    1. Categorize assets by "Block" and "Department" using a table.
    2. Analyze the "Environment" type.
    3. List key "Offices" and their asset counts in a table.
    4. Highlight blocks with high "Maintenance" items.
  `);
};

export const generateEntityReport = async (assets: Asset[], entityType: 'Block' | 'Department' | 'Office', entityName: string) => {
  const filteredAssets = assets.filter(a => {
    if (entityType === 'Block') return a.block === entityName;
    if (entityType === 'Department') return a.department === entityName;
    if (entityType === 'Office') return a.location === entityName;
    return false;
  });

  if (filteredAssets.length === 0) {
    return `No assets found for ${entityType}: "${entityName}".`;
  }

  return analyzeAssetsWithGemini(filteredAssets, `
    Generate a detailed status and audit report for the ${entityType}: "${entityName}".
    Include: 
    - Executive Summary
    - Total Valuation Table
    - Asset Condition Assessment (Table)
    - Recommendations for maintenance or replacement.
    
    Ensure all lists are formatted as Markdown Tables.
  `);
};