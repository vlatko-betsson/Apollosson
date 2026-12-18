import { test as base, expect } from '@mobilewright/test';
import { AccountMenuPage } from '../pages/account-menu.page';
import { BonusOfferPage } from '../pages/bonus-offer.page';
import { HomePage } from '../pages/home.page';
import { LoginPage } from '../pages/login.page';
import { Registration } from '../pages/registration.page';
import { configOf } from '../support/environment';

export type ExtraFixtures = {
	home: HomePage;
	login: LoginPage;
	accountMenu: AccountMenuPage;
	bonusOffer: BonusOfferPage;
	registration: Registration;
};

export const fixture = base.extend<ExtraFixtures>({
	home: async ({ screen }, use) => {
		const home = new HomePage(screen);
		await use(home);
	},
	login: async ({ screen }, use) => {
		const login = new LoginPage(screen);
		await use(login);
	},
	accountMenu: async ({ screen }, use) => {
		const accountMenu = new AccountMenuPage(screen);
		await use(accountMenu);
	},
	bonusOffer: async ({ screen }, use) => {
		const bonusOffer = new BonusOfferPage(screen);
		await use(bonusOffer);
	},
	// The environment (qa / prod) comes from the project name, e.g. android-qa.
	registration: async ({}, use, worker) => {
		const registration = new Registration(configOf(worker.project.name));
		await use(registration);
	},
});

export { expect };
