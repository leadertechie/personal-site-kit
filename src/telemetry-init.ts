/**
 * Shared telemetry helper for personal-site-kit.
 *
 * Provides lazy loggers (console at WARN+) by default.
 * Call configureR2Logging(env) at worker startup to also write
 * structured logs to R2 for production observability.
 *
 * Usage:
 *   import { getDefaultLogger, configureR2Logging } from './telemetry-init.js';
 *   configureR2Logging(env);                     // once at startup
 *   const log = getDefaultLogger('about-me');    // per handler
 */

import {
  LoggerProvider,
  consoleAdapter,
  r2Adapter,
  LogLevel,
  LoggerInterface,
} from "@leadertechie/telemetry";
import type { R2Bucket } from "@leadertechie/telemetry";

let _sharedProvider: LoggerProvider | null = null;

function getSharedProvider(): LoggerProvider {
  if (!_sharedProvider) {
    _sharedProvider = new LoggerProvider({ serviceName: 'personal-site-kit' });
    _sharedProvider.addAdapter(consoleAdapter({ level: LogLevel.WARN }));
  }
  return _sharedProvider;
}

const defaultLoggers = new Map<string, LoggerInterface>();

export function getDefaultLogger(serviceName: string): LoggerInterface {
  let log = defaultLoggers.get(serviceName);
  if (!log) {
    log = getSharedProvider().getLogger(serviceName);
    defaultLoggers.set(serviceName, log);
  }
  return log;
}

/**
 * Configure R2 log shipping. Call once at worker startup with the env
 * containing the R2 bucket binding. Logs are written to `logs/` prefix
 * with daily rotation via timestamped keys.
 *
 * @param env - The CF Worker env object with an optional LOGS_BUCKET binding
 */
export function configureR2Logging(env?: { LOGS_BUCKET?: R2Bucket }): void {
  if (!env?.LOGS_BUCKET) return;
  const provider = getSharedProvider();
  provider.addAdapter(
    r2Adapter({
      binding: env.LOGS_BUCKET,
      prefix: 'logs/personal-site-kit',
      maxFileSize: 256_000, // 256 KB per file — rotate frequently
    })
  );
}

export type { LoggerInterface } from "@leadertechie/telemetry";
