import { Env } from './enums';
import { selectedBrand } from './brands';
import type { EnvConfig, RunConfig } from './interfaces';
import { prodConfig } from './prod.config';
import { qaConfig } from './qa.config';

const configs: Record<Env, EnvConfig> = { [Env.Qa]: qaConfig, [Env.Prod]: prodConfig };

export const wipeApp = process.env.BETSSON_WIPE_APP === '1';

export const isBrowserStack = () => device === 'browserstack';

export type Device = 'physical' | 'emulator' | 'browserstack';
const devices: Device[] = ['physical', 'emulator', 'browserstack'];

/** DEVICE=physical | emulator | browserstack (default). Not needed to only register a player. */
export const device = (process.env.DEVICE || 'browserstack') as Device;
if (!devices.includes(device)) throw new Error(`DEVICE must be one of: ${devices.join(', ')} (got "${device}").`);

/** FUND=true registers a funded player (QA only). */
export const fundFromEnv = () => process.env.FUND === 'true';

// The environment comes from ENV=qa|prod, or from the project name (android-qa, android-prod).
// The brand comes from BRAND=<name>, see support/brands.ts.
export function configOf(projectName = ''): RunConfig {
  const fromVariable = process.env.ENV?.toLowerCase();
  const fromProject = Object.values(Env).find((value) => projectName.endsWith(`-${value}`));
  if (fromVariable && !Object.values(Env).includes(fromVariable as Env)) throw new Error(`ENV must be qa or prod (got "${fromVariable}").`);
  if (fromVariable && fromProject && fromVariable !== fromProject) {
    throw new Error(`ENV=${fromVariable} does not match the project "${projectName}". Drop one of them.`);
  }
  const env = (fromVariable as Env | undefined) ?? fromProject;
  if (!env) throw new Error('Set ENV=qa or ENV=prod (or run a project that ends with -qa / -prod).');
  if (env === Env.Qa && wipeApp) {
    throw new Error('BETSSON_WIPE_APP resets the app to prod. Select QA in the app and run without it.');
  }
  return { ...configs[env], ...selectedBrand(env) };
}
