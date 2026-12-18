import type { DialogHandler } from 'mobilewright';

const alertRules = [
  { title: 'Privacy Notice', button: 'Allow all' },
  { title: 'Enable Notifications and Enjoy Exclusive Surprises!', button: 'Allow' },
];

export const handleBetssonAlert: DialogHandler = async (dialog) => {
  if (dialog.isSystem()) {
    const message = dialog.message().trim().replace(/\s+/g, ' ');
    if (/^allow betsson dev to send you notifications\?$/i.test(message)) {
      await dialog.accept();
    }
    return;
  }

  const actualTitle = dialog.title().trim().replace(/\s+/g, ' ');
  const rule = alertRules.find(({ title }) => title === actualTitle);
  if (rule) {
    await dialog.tap(rule.button);
  }
};
