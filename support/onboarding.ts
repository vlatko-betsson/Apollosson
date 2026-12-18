import type { Screen } from 'mobilewright';
import { AccountMenuPage } from '../pages/account-menu.page';
import { CountrySelectionPage } from '../pages/country-selection.page';
import { HomePage } from '../pages/home.page';
import { LoginPage } from '../pages/login.page';
import { WelcomePage } from '../pages/welcome.page';

export async function finishBetssonOnboarding(screen: Screen, country: string) {
  const countrySelection = new CountrySelectionPage(screen);
  const welcome = new WelcomePage(screen);
  const home = new HomePage(screen);
  const login = new LoginPage(screen);
  const accountMenu = new AccountMenuPage(screen);
  const ready = home.loginButton.or(login.emailInput).or(home.accountIcon).or(accountMenu.loginButton);

  await countrySelection.confirmButton.or(welcome.heading).or(ready).waitFor({ state: 'visible' });
  if (await countrySelection.confirmButton.isVisible()) {
    await countrySelection.selectCountry(country);
  }
  await welcome.skipIfShown(ready);
}
