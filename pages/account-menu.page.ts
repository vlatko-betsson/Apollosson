import type { Screen } from 'mobilewright';

export class AccountMenuPage {
  constructor(private readonly screen: Screen) {}

  get loginButton() {
    return this.screen.getByTestId('android:id/button_login');
  }

  async signOut() {
    const logout = this.screen.getByTestId('Logout')
      .or(this.screen.getByText(/^log\s*out$/i));
    await logout.scrollIntoViewIfNeeded({ maxSwipes: 6 });
    await logout.tap();
  }
}
