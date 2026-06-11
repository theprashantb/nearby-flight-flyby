import * as SecureStore from 'expo-secure-store';

import type { BoundingBox, FlightState, GeoLocation } from '@/src/types/flight';
import { bearingDegrees, haversineDistanceKm } from '@/src/utils/geo';

const OPENSKY_API = 'https://opensky-network.org/api';
const OPENSKY_TOKEN_URL =
  'https://auth.opensky-network.org/auth/realms/opensky-network/protocol/openid-connect/token';

const CLIENT_ID_KEY = 'opensky_client_id';
const CLIENT_SECRET_KEY = 'opensky_client_secret';
const TOKEN_CACHE_KEY = 'opensky_token_cache';

interface TokenCache {
  accessToken: string;
  expiresAt: number;
}

let tokenCache: TokenCache | null = null;
let lastAuthError: string | null = null;

export function getLastAuthError(): string | null {
  return lastAuthError;
}

async function loadPersistedToken(): Promise<TokenCache | null> {
  try {
    const raw = await SecureStore.getItemAsync(TOKEN_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<TokenCache>;
    if (
      parsed &&
      typeof parsed.accessToken === 'string' &&
      typeof parsed.expiresAt === 'number'
    ) {
      return { accessToken: parsed.accessToken, expiresAt: parsed.expiresAt };
    }
  } catch {
    // Ignore corrupt cache.
  }
  return null;
}

async function persistToken(cache: TokenCache | null): Promise<void> {
  try {
    if (cache) {
      await SecureStore.setItemAsync(TOKEN_CACHE_KEY, JSON.stringify(cache));
    } else {
      await SecureStore.deleteItemAsync(TOKEN_CACHE_KEY);
    }
  } catch {
    // Persisting the token is best-effort.
  }
}

export class OpenSkyRateLimitError extends Error {
  retryAfterSeconds: number;

  constructor(retryAfterSeconds: number) {
    super(`OpenSky rate limited. Retry after ${retryAfterSeconds}s`);
    this.name = 'OpenSkyRateLimitError';
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export async function saveOpenSkyCredentials(
  clientId: string,
  clientSecret: string,
): Promise<void> {
  await SecureStore.setItemAsync(CLIENT_ID_KEY, clientId.trim());
  await SecureStore.setItemAsync(CLIENT_SECRET_KEY, clientSecret.trim());
  tokenCache = null;
  await persistToken(null);
}

export async function clearOpenSkyCredentials(): Promise<void> {
  await SecureStore.deleteItemAsync(CLIENT_ID_KEY);
  await SecureStore.deleteItemAsync(CLIENT_SECRET_KEY);
  tokenCache = null;
  await persistToken(null);
}

export async function getOpenSkyCredentials(): Promise<{
  clientId: string | null;
  clientSecret: string | null;
}> {
  const clientId = await SecureStore.getItemAsync(CLIENT_ID_KEY);
  const clientSecret = await SecureStore.getItemAsync(CLIENT_SECRET_KEY);
  return { clientId, clientSecret };
}

export async function hasOpenSkyCredentials(): Promise<boolean> {
  const { clientId, clientSecret } = await getOpenSkyCredentials();
  return Boolean(clientId?.trim() && clientSecret?.trim());
}

export interface OpenSkyFetchMeta {
  authenticated: boolean;
  creditsRemaining: number | null;
}

export interface OpenSkyFetchResult {
  flights: FlightState[];
  meta: OpenSkyFetchMeta;
}

async function fetchAccessToken(): Promise<string | null> {
  const { clientId, clientSecret } = await getOpenSkyCredentials();
  if (!clientId || !clientSecret) {
    lastAuthError = null;
    return null;
  }

  if (!tokenCache) {
    tokenCache = await loadPersistedToken();
  }

  if (tokenCache && Date.now() < tokenCache.expiresAt - 60_000) {
    return tokenCache.accessToken;
  }

  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: clientId.trim(),
    client_secret: clientSecret.trim(),
  });

  let response: Response;
  try {
    response = await fetch(OPENSKY_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
  } catch (networkError) {
    lastAuthError =
      networkError instanceof Error
        ? `Network error: ${networkError.message}`
        : 'Network error reaching OpenSky auth server.';
    throw new Error(lastAuthError);
  }

  if (!response.ok) {
    let detail = '';
    try {
      const text = await response.text();
      detail = text ? ` – ${text.slice(0, 160)}` : '';
    } catch {
      detail = '';
    }

    if (response.status === 401 || response.status === 400) {
      lastAuthError = `Invalid client ID or secret (HTTP ${response.status})${detail}`;
    } else {
      lastAuthError = `OpenSky auth failed (HTTP ${response.status})${detail}`;
    }
    tokenCache = null;
    await persistToken(null);
    throw new Error(lastAuthError);
  }

  const data = (await response.json()) as {
    access_token?: string;
    expires_in?: number;
  };

  if (!data.access_token) {
    lastAuthError = 'OpenSky auth response did not include a token.';
    throw new Error(lastAuthError);
  }

  lastAuthError = null;
  tokenCache = {
    accessToken: data.access_token,
    expiresAt: Date.now() + (data.expires_in ?? 1800) * 1000,
  };
  await persistToken(tokenCache);

  return data.access_token;
}

export interface OpenSkyStatusSnapshot {
  credentialsConfigured: boolean;
  authenticated: boolean;
}

/**
 * Restores OpenSky auth status on app launch without a full data fetch.
 * Reuses the persisted access token when still valid, otherwise silently
 * re-authenticates with the saved credentials. This avoids the need to
 * manually re-save/test credentials after a reload.
 */
export async function restoreOpenSkyStatus(): Promise<OpenSkyStatusSnapshot> {
  const credentialsConfigured = await hasOpenSkyCredentials();
  if (!credentialsConfigured) {
    return { credentialsConfigured: false, authenticated: false };
  }

  try {
    const token = await fetchAccessToken();
    return { credentialsConfigured: true, authenticated: Boolean(token) };
  } catch {
    return { credentialsConfigured: true, authenticated: false };
  }
}

export interface OpenSkyConnectionTest {
  ok: boolean;
  message: string;
}

export async function testOpenSkyConnection(): Promise<OpenSkyConnectionTest> {
  const { clientId, clientSecret } = await getOpenSkyCredentials();
  if (!clientId || !clientSecret) {
    return {
      ok: false,
      message: 'No credentials saved. Enter your client ID and secret first.',
    };
  }

  // Force a fresh token request.
  tokenCache = null;
  try {
    const token = await fetchAccessToken();
    if (token) {
      return { ok: true, message: 'Connected. OpenSky credentials are valid.' };
    }
    return { ok: false, message: 'Could not obtain a token.' };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : 'Authentication failed.',
    };
  }
}

function parseStateVector(
  raw: unknown[],
  userLocation: GeoLocation,
): FlightState | null {
  const latitude = raw[6] as number | null;
  const longitude = raw[5] as number | null;

  if (latitude == null || longitude == null) {
    return null;
  }

  const onGround = Boolean(raw[8]);
  const flightLocation = { latitude, longitude };

  return {
    icao24: String(raw[0]),
    callsign: raw[1] ? String(raw[1]).trim() || null : null,
    originCountry: String(raw[2] ?? ''),
    longitude,
    latitude,
    baroAltitude: (raw[7] as number | null) ?? null,
    geoAltitude: (raw[13] as number | null) ?? null,
    velocity: (raw[9] as number | null) ?? null,
    trueTrack: (raw[10] as number | null) ?? null,
    verticalRate: (raw[11] as number | null) ?? null,
    onGround,
    distanceKm: haversineDistanceKm(userLocation, flightLocation),
    bearing: bearingDegrees(userLocation, flightLocation),
  };
}

function parseCreditsRemaining(response: Response): number | null {
  const raw = response.headers.get('X-Rate-Limit-Remaining');
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

export async function getStatesInBoundingBox(
  bbox: BoundingBox,
  userLocation: GeoLocation,
): Promise<OpenSkyFetchResult> {
  const params = new URLSearchParams({
    lamin: bbox.lamin.toFixed(4),
    lomin: bbox.lomin.toFixed(4),
    lamax: bbox.lamax.toFixed(4),
    lomax: bbox.lomax.toFixed(4),
  });

  const headers: Record<string, string> = {};
  const token = await fetchAccessToken();
  const authenticated = Boolean(token);
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${OPENSKY_API}/states/all?${params}`, {
    headers,
  });

  if (response.status === 429) {
    const retryAfter = Number(
      response.headers.get('X-Rate-Limit-Retry-After-Seconds') ?? '60',
    );
    throw new OpenSkyRateLimitError(retryAfter);
  }

  if (!response.ok) {
    throw new Error(`OpenSky request failed (${response.status})`);
  }

  const payload = (await response.json()) as {
    states: unknown[][] | null;
  };

  const meta: OpenSkyFetchMeta = {
    authenticated,
    creditsRemaining: parseCreditsRemaining(response),
  };

  if (!payload.states) {
    return { flights: [], meta };
  }

  const flights = payload.states
    .map((state) => parseStateVector(state, userLocation))
    .filter((state): state is FlightState => state !== null);

  return { flights, meta };
}
