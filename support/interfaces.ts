import type { Brand, Env, Jurisdiction, Market } from './enums';

/** Per environment (qa / prod): where to register and what the app needs. */
export interface EnvConfig {
  env: Env;
  market: Market;
  customerApiUrlVar: string; // .env variable holding the customer API url used to register players
  playerVarPrefix: string; // .env variables of an existing player: <prefix>_EMAIL / <prefix>_PASSWORD
  extraRegistrationData?: object; // merged into the registration request body
  funding?: { accountUrlVar: string; transferUrlVar: string }; // only where players can be funded (QA)
}

/** Per brand + jurisdiction, selected with BRAND=<name>. */
export interface BrandTarget {
  name: string;
  brand: Brand;
  jurisdiction: Jurisdiction;
  brandId: string; // wallet BrandId
  prod: boolean; // can players be registered on prod
}

/** What a test run works with: the environment plus the selected brand. */
export type RunConfig = EnvConfig & BrandTarget;
