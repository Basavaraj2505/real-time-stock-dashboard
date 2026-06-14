/**
 * Simple timestamped logger utility.
 * Provides info, error, warn, and debug levels.
 */
const timestamp = (): string => new Date().toISOString();

export const logger = {
  info: (msg: string, ...args: unknown[]): void =>
    console.log(`[${timestamp()}] INFO  ${msg}`, ...args),
  error: (msg: string, ...args: unknown[]): void =>
    console.error(`[${timestamp()}] ERROR ${msg}`, ...args),
  warn: (msg: string, ...args: unknown[]): void =>
    console.warn(`[${timestamp()}] WARN  ${msg}`, ...args),
  debug: (msg: string, ...args: unknown[]): void =>
    console.debug(`[${timestamp()}] DEBUG ${msg}`, ...args),
};
