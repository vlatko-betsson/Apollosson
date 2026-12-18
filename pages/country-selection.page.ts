import type { Screen } from 'mobilewright';

export class CountrySelectionPage {
  constructor(private readonly screen: Screen) {}

  get confirmButton() {
    return this.screen.getByTestId('com.betsson.android.dev:id/confirm_country_btn');
  }

  async selectCountry(country: string) {
    await this.screen.getByRole('text', { name: country }).tap();
    await this.confirmButton.tap();
  }
}
