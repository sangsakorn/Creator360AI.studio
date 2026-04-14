const API_URL = process.env.REACT_APP_BACKEND_URL || '';

async function apiCall(endpoint: string, data?: any, method: string = 'POST') {
  const opts: RequestInit = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (data) opts.body = JSON.stringify(data);

  const response = await fetch(`${API_URL}${endpoint}`, opts);
  if (!response.ok) {
    const err = await response.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(err.detail || 'API Error');
  }
  return response.json();
}

export const api = {
  health: () => apiCall('/api/health', undefined, 'GET'),

  generateScripts: (productName: string, productPrice: string, offerLink: string = '') =>
    apiCall('/api/generate/scripts', { product_name: productName, product_price: productPrice, offer_link: offerLink }),

  analyzeContent: (prompt: string, mode: string) =>
    apiCall('/api/analyze/content', { prompt, mode }),

  smartAnalyze: (content: string, instruction: string) =>
    apiCall('/api/smart/analyze', { content, instruction }),

  generateImage: (prompt: string, size: string = '1024x1792') =>
    apiCall('/api/generate/image', { prompt, size }),

  generateVideo: (prompt: string, model: string = 'sora-2', aspectRatio: string = '9:16') =>
    apiCall('/api/generate/video', { prompt, model, aspect_ratio: aspectRatio }),

  parseCSV: (csvText: string) =>
    apiCall('/api/parse/csv', { csv_text: csvText }),
};
