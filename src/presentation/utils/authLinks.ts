import { container } from '@/di/container';
import type { User } from '@/domain/entities/User';

export function readUrlParam(url: string, name: string): string | null {
  const queryAndHash = url.split(/[?#]/).slice(1).join('&');
  if (!queryAndHash) return null;

  for (const parameter of queryAndHash.split('&')) {
    const [rawKey, ...valueParts] = parameter.split('=');
    if (!rawKey) continue;
    const key = decodeURIComponent(rawKey.replace(/\+/g, ' '));
    if (key === name) {
      return decodeURIComponent(valueParts.join('=').replace(/\+/g, ' '));
    }
  }
  return null;
}

export async function establishSessionFromAuthUrl(url: string): Promise<User | null> {
  const linkError =
    readUrlParam(url, 'error_description') ?? readUrlParam(url, 'error');
  if (linkError) {
    throw new Error(linkError);
  }

  const code = readUrlParam(url, 'code');
  if (code) {
    await container.useCases.exchangeRecoveryCode.execute(code);
    return container.useCases.getCurrentUser.execute();
  }

  const accessToken = readUrlParam(url, 'access_token');
  const refreshToken = readUrlParam(url, 'refresh_token');
  if (accessToken && refreshToken) {
    await container.useCases.setRecoverySession.execute(accessToken, refreshToken);
    return container.useCases.getCurrentUser.execute();
  }

  // Fallback por si onAuthStateChange ya procesó la sesión
  return container.useCases.getCurrentUser.execute();
}