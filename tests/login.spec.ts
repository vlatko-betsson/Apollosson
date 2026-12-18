import { test, expect } from '@mobilewright/test';
import type { Device } from 'mobilewright';
import { AccountMenuPage } from '../pages/account-menu.page';
import { BonusOfferPage } from '../pages/bonus-offer.page';
import { HomePage } from '../pages/home.page';
import { LoginPage } from '../pages/login.page';
import { handleBetssonAlert } from '../support/alerts';
import { getBetssonCredentials } from '../support/credentials';
import { configOf, isBrowserStack, wipeApp } from '../support/environment';
import { finishBetssonOnboarding } from '../support/onboarding';
import { signOut } from '../support/session';

async function closeApp(device: Device, bundleId: string) {
  try {
    await device.terminateApp(bundleId);
  } catch (error) {
    // Physical iOS devices report an already-stopped app as an error.
    if (!(error instanceof Error && error.message.includes(`process of ${bundleId} not found`))) {
      throw error;
    }
  }
}

test.beforeEach(({}, testInfo) => {
  getBetssonCredentials(configOf(testInfo.project.name));
});

test.beforeEach(async ({ app, device, screen }, testInfo) => {
  const browserStack = isBrowserStack();
  if (!browserStack && wipeApp) {
    await app.clearData();
  } else {
    // Restart the process without changing the saved environment or session.
    await closeApp(device, app.bundleId);
  }
  screen.on('dialog', handleBetssonAlert);
  await device.launchApp(app.bundleId);

  await finishBetssonOnboarding(screen, configOf(testInfo.project.name).market);
  if (!browserStack && !wipeApp) await signOut(screen, { onlyIfSignedIn: true });
});

test.afterEach(async ({ app, device, screen }) => {
  screen.off('dialog', handleBetssonAlert);
  await closeApp(device, app.bundleId);
});

test('can sign in', async ({ screen, app }, testInfo) => {
  const [email, password] = getBetssonCredentials(configOf(testInfo.project.name));
  const bonusOffer = new BonusOfferPage(screen);
  const home = new HomePage(screen);
  const login = new LoginPage(screen);
  const accountMenu = new AccountMenuPage(screen);

  if (!(await login.emailInput.isVisible())) {
    if (await accountMenu.loginButton.isVisible()) await accountMenu.loginButton.tap();
    else await home.openLogin();
  }
  await login.signIn(email, password);
  await bonusOffer.dismissIfShown(home.accountIcon);
  await expect(home.accountIcon).toBeVisible();

  if (isBrowserStack()) return;
  if (wipeApp) await app.clearData();
  else await signOut(screen);
});


//ENV=prod npm run debug:browserstack login.spec.ts