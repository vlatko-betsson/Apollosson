import { expect } from '@mobilewright/test';
import type { Locator, Screen } from 'mobilewright';

export class BonusOfferPage {
  constructor(private readonly screen: Screen) {}

  get doItLaterButton() {
    return this.screen.getByText(/^I['’]ll do it later$/i);
  }

  async dismissIfShown(signedInHome: Locator) {
    const later = this.doItLaterButton;
    await expect.poll(
      async () => (await later.isVisible()) || (await signedInHome.isVisible()),
      { message: 'Wait for the bonus offer or signed-in Home', timeout: signedInHome.expectTimeout },
    ).toBe(true);

    if (await later.isVisible()) await later.tap();
  }
}
