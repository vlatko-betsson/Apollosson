import type { EnvConfig } from './interfaces';

/** The existing player of the environment, read from .env: <playerVarPrefix>_EMAIL / <playerVarPrefix>_PASSWORD. */
export function getBetssonCredentials(config: EnvConfig): [email: string, password: string] {
  const email = process.env[`${config.playerVarPrefix}_EMAIL`];
  const password = process.env[`${config.playerVarPrefix}_PASSWORD`];
  if (!email || !password) {
    throw new Error(`Set ${config.playerVarPrefix}_EMAIL and ${config.playerVarPrefix}_PASSWORD in .env or the environment.`);
  }
  return [email, password];
}
