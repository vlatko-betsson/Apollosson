import type { Screen } from 'mobilewright';

export class LoginPage {
  constructor(private readonly screen: Screen) {}

  get emailInput() {
    return this.screen.getByTestId('com.betsson.android.dev:id/edit_text_email');
  }

  async signIn(email: string, password: string) {
    await this.emailInput.fill(email, { mask: true });
    await this.screen.getByTestId('com.betsson.android.dev:id/edit_text_password').fill(password, { mask: true });
    await this.screen.keyboard.hide();
    await this.screen.getByTestId('com.betsson.android.dev:id/button_login_email').tap();
  }
}
