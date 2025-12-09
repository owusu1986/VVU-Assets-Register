
// Types for GAS server functions
declare global {
  interface Window {
    google?: {
      script: {
        run: {
          withSuccessHandler: (callback: (result: any) => void) => {
            withFailureHandler: (callback: (error: any) => void) => any;
          };
          api_loadAllData: () => void;
          api_saveData: (key: string, data: any) => void;
          api_analyzeWithGemini: (prompt: string) => void;
        };
      };
    };
  }
}

const isGAS = () => typeof window !== 'undefined' && window.google && window.google.script;

export const storageService = {
  /**
   * Loads all data keys at once.
   * Returns a promise that resolves to a map of { key: data }.
   */
  loadAll: async (): Promise<Record<string, any>> => {
    if (isGAS()) {
      return new Promise((resolve, reject) => {
        window.google!.script.run
          .withSuccessHandler((data) => resolve(data))
          .withFailureHandler((err) => reject(err))
          .api_loadAllData();
      });
    } else {
      // LocalStorage fallback for dev
      const result: Record<string, any> = {};
      const keys = ['vvu_assets', 'vvu_blocks', 'vvu_staff', 'vvu_departments', 'vvu_offices'];
      keys.forEach(key => {
        const item = localStorage.getItem(key);
        if (item) result[key] = JSON.parse(item);
      });
      return Promise.resolve(result);
    }
  },

  /**
   * Saves a specific key.
   */
  save: async (key: string, data: any): Promise<void> => {
    if (isGAS()) {
      return new Promise((resolve, reject) => {
        window.google!.script.run
          .withSuccessHandler(() => resolve())
          .withFailureHandler((err) => reject(err))
          .api_saveData(key, data);
      });
    } else {
      localStorage.setItem(key, JSON.stringify(data));
      return Promise.resolve();
    }
  },

  /**
   * Calls Gemini AI via Server Proxy (GAS) or Client (Dev)
   */
  analyzeAI: async (prompt: string): Promise<string> => {
    if (isGAS()) {
      return new Promise((resolve) => {
        window.google!.script.run
          .withSuccessHandler((text: string) => resolve(text))
          .withFailureHandler((err: any) => resolve("Error contacting AI server: " + err))
          .api_analyzeWithGemini(prompt);
      });
    } else {
        // In local dev, we might not have the API key available safely
        // You could import the direct client here if strict local dev is needed
        return "AI is running in Local Dev Mode. Deploy to GAS to use Server Proxy.";
    }
  }
};
