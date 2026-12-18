import { test } from '@playwright/test';
import { Registration } from '../pages/registration.page';
import { configOf, fundFromEnv } from '../support/environment';

// Registers a player without a device. Pick it with variables:
//   BRAND=betsson-mga ENV=prod FUND=false npm run register
test('register a player', async () => {
  await new Registration(configOf()).registerNewPlayer({ funded: fundFromEnv() });
});
