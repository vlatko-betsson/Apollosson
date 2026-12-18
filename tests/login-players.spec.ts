import type { App, Device, Screen } from 'mobilewright';
import { fixture as test, expect } from '../fixtures/fixture.fixture';
import { handleBetssonAlert } from '../support/alerts';
import { configOf, fundFromEnv, isBrowserStack } from '../support/environment';
import { finishBetssonOnboarding } from '../support/onboarding';
import { signOut } from '../support/session';

// Variables, set before the command: BRAND (support/brands.ts), ENV=qa|prod, FUND=true|false (default false, QA only), DEVICE=physical|emulator|browserstack (default).

async function closeApp(device: Device, bundleId: string) {
  try {
    await device.terminateApp(bundleId);
  } catch (error) {
    // Physical iOS devices report an already-stopped app as an error.
    if (!(error instanceof Error && error.message.includes(`process of ${bundleId} not found`))) throw error;
  }
}

// Called after the player is registered, so the player is created (and printed) even if the app flow fails.
async function startApp({ app, device, screen }: { app: App; device: Device; screen: Screen }) {
  await closeApp(device, app.bundleId);
  screen.on('dialog', handleBetssonAlert);
  await device.launchApp(app.bundleId);

  await finishBetssonOnboarding(screen, configOf().market);
  if (!isBrowserStack()) await signOut(screen, { onlyIfSignedIn: true });
}

test.afterEach(async ({ app, device, screen }) => {
  screen.off('dialog', handleBetssonAlert);
  await closeApp(device, app.bundleId);
});


test('can register a player', async ({ app, device, screen, registration, home, login, accountMenu, bonusOffer }) => {
  const { email, password } = await registration.registerNewPlayer({ funded: fundFromEnv() });
});


test('can sign in with an unfunded player', async ({ app, device, screen, registration, home, login, accountMenu, bonusOffer }) => {
  const { email, password } = await registration.registerNewPlayer();
  await startApp({ app, device, screen });

  if (!(await login.emailInput.isVisible())) {
    if (await accountMenu.loginButton.isVisible()) await accountMenu.loginButton.tap();
    else await home.openLogin();
  }
  await login.signIn(email, password);
  await bonusOffer.dismissIfShown(home.accountIcon);
  await expect(home.accountIcon).toBeVisible();

  if (!isBrowserStack()) await signOut(screen);
});

test('can sign in with a funded player', async ({ app, device, screen, registration, home, login, accountMenu, bonusOffer }) => {
  const { email, password } = await registration.registerNewPlayer({ funded: true });
  await startApp({ app, device, screen });

  if (!(await login.emailInput.isVisible())) {
    if (await accountMenu.loginButton.isVisible()) await accountMenu.loginButton.tap();
    else await home.openLogin();
  }
  await login.signIn(email, password);
  await bonusOffer.dismissIfShown(home.accountIcon);
  await expect(home.accountIcon).toBeVisible();

  if (!isBrowserStack()) await signOut(screen);
});




//BRAND=betsson-mga ENV=prod FUND=false DEVICE=browserstack npx mobilewright test --config=configs/mobilewright.config.ts -g "can sign in with an unfunded player"
