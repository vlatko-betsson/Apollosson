import { Env, Market } from './enums';
import type { EnvConfig } from './interfaces';

export const qaConfig: EnvConfig = {
  env: Env.Qa,
  market: Market.Malta,
  customerApiUrlVar: 'CUSTOMER_API_URL',
  playerVarPrefix: 'BETSSON_QA',
  funding: { accountUrlVar: 'WALLET_ACCOUNT_URL', transferUrlVar: 'WALLET_TRANSFER_URL' },
};
