import type { Locator, Screen } from 'mobilewright';

export class WelcomePage {
  constructor(private readonly screen: Screen) {}

  get heading() {
    return this.screen.getByText('Welcome to the new', { exact: true });
  }

  async skipIfShown(nextScreen: Locator) {
    const welcome = this.heading;
    // After the country is confirmed the splash screen can take ~20s on a fresh BrowserStack device.
    // The Privacy Notice is dismissed meanwhile by handleBetssonAlert (support/alerts.ts).
    // Proceed as soon as either onboarding or the next screen is visible.
    await welcome.or(nextScreen).waitFor({ state: 'visible', timeout: 60_000 });
    if (await welcome.isVisible()) {
      await this.screen.getByText('Skip', { exact: true }).tap();
    }
  }
}
