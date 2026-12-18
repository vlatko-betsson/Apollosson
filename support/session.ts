import { expect } from '@mobilewright/test';
import type { Screen } from 'mobilewright';
import { AccountMenuPage } from '../pages/account-menu.page';
import { HomePage } from '../pages/home.page';
import { LoginPage } from '../pages/login.page';

export async function signOut(screen: Screen, { onlyIfSignedIn = false } = {}) {
  const home = new HomePage(screen);
  const accountMenu = new AccountMenuPage(screen);
  const login = new LoginPage(screen);
  const signedOut = home.loginButton.or(accountMenu.loginButton).or(login.emailInput);

  if (onlyIfSignedIn && await signedOut.isVisible()) return;

  await home.accountIcon.tap();
  await accountMenu.signOut();
  await expect(signedOut).toBeVisible();
}
