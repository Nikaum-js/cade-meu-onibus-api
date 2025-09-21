import type { SPTransLineResponse, SPTransBusResponse } from '../../modules/lines/schemas';

export class SPTransClient {
  private baseUrl = 'http://api.olhovivo.sptrans.com.br/v2.1';
  private token: string;
  private sessionId: string | null = null;
  private lastAuth: number = 0;
  private readonly authTtl = 50 * 60 * 1000;

  constructor(token: string) {
    this.token = token;
  }

  private async authenticate(): Promise<void> {
    const now = Date.now();

    if (this.sessionId && (now - this.lastAuth) < this.authTtl) {
      return;
    }

    const authUrl = `${this.baseUrl}/Login/Autenticar?token=${this.token}`;

    const response = await fetch(authUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`SPTrans authentication failed: ${response.status} ${response.statusText}`);
    }

    const isAuthenticated = await response.text();

    if (isAuthenticated !== 'true') {
      throw new Error(`SPTrans authentication failed: Response was "${isAuthenticated}", expected "true"`);
    }

    const cookies = response.headers.get('set-cookie');

    if (cookies) {
      // SPTrans uses 'apiCredentials' cookie instead of JSESSIONID
      const sessionMatch = cookies.match(/apiCredentials=([^;]+)/);
      if (sessionMatch && sessionMatch[1]) {
        this.sessionId = sessionMatch[1];
        this.lastAuth = now;
      }
    }
  }

  private async makeRequest<T>(endpoint: string, retries = 3): Promise<T> {
    await this.authenticate();

    const url = `${this.baseUrl}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };

    if (this.sessionId) {
      headers['Cookie'] = `apiCredentials=${this.sessionId}`;
    }

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const response = await fetch(url, { headers });

        if (!response.ok) {
          if (response.status === 401 && attempt < retries) {
            // Clear session and re-authenticate
            this.sessionId = null;
            this.lastAuth = 0;
            await this.authenticate();
            // Update headers with new session
            if (this.sessionId) {
              headers['Cookie'] = `apiCredentials=${this.sessionId}`;
            }
            continue;
          }
          throw new Error(`SPTrans API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        return data as T;

      } catch (error) {
        if (attempt === retries) {
          throw error;
        }

        // Exponential backoff
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw new Error('Max retries exceeded');
  }

  async searchLines(query: string): Promise<SPTransLineResponse[]> {
    const endpoint = `/Linha/Buscar?termosBusca=${encodeURIComponent(query)}`;
    return this.makeRequest<SPTransLineResponse[]>(endpoint);
  }

  async getBusPositions(lineId: number): Promise<SPTransBusResponse> {
    const endpoint = `/Posicao/Linha?codigoLinha=${lineId}`;
    return this.makeRequest<SPTransBusResponse>(endpoint);
  }
}