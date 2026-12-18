import { Env, Market } from './enums';
import type { EnvConfig } from './interfaces';

export const prodConfig: EnvConfig = {
  env: Env.Prod,
  market: Market.Malta,
  customerApiUrlVar: 'CUSTOMER_API_URL_PROD',
  playerVarPrefix: 'BETSSON_PROD',
  extraRegistrationData: { Person: { DataSource: 'CompleteRegistrationDataLoadedFromRenaper' } },
  // No funding: players cannot be funded on prod.
};
