export class Validators {
  static validateSPTransToken(token?: string): void {
    if (!token || token.trim() === '' || token === 'sua_chave_aqui') {
      throw new Error('SPTRANS_TOKEN environment variable is required and must be a valid token from SPTrans');
    }
  }

  static isAuthenticationError(error: unknown): boolean {
    return error instanceof Error && error.message.includes('authentication failed');
  }

  static isSPTransUnavailableError(error: unknown): boolean {
    return error instanceof Error && (
      error.message.includes('authentication failed') ||
      error.message.includes('SPTrans API error: 503') ||
      error.message.includes('SPTrans API error: 502')
    );
  }
}