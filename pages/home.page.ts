import type { Screen } from 'mobilewright';

export class HomePage {
  constructor(private readonly screen: Screen) {}

  get loginButton() {
    return this.screen.getByTestId('android:id/login_register_button');
  }

  get accountIcon() {
    return this.screen.getByLabel('Customer Action Icon');
  }

  async openLogin() {
    await this.loginButton.tap();
  }
}
