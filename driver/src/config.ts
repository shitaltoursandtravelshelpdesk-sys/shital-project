/**
 * Website server that stores orders.
 * Phone and PC must be on the same Wi-Fi. Set EXPO_PUBLIC_API_URL in driver/.env
 * (e.g. EXPO_PUBLIC_API_URL=http://192.168.1.5:3000), or after going live: https://shitaltravels.com
 */
declare const process: { env: Record<string, string | undefined> };
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://10.154.44.65:3000').replace(/\/$/, '');
