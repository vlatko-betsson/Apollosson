import { browserStackDriver } from '@browserstack/mobilewright';
import { defineConfig } from 'mobilewright';
import { mobilewrightSharedConfig } from './mobilewright.shared.ts';

const geoLocation = process.env.BROWSERSTACK_GEO_LOCATION?.trim().toUpperCase();
if (geoLocation && !/^[A-Z]{2}$/.test(geoLocation)) {
  throw new Error('BROWSERSTACK_GEO_LOCATION must be a two-letter country code (e.g. MT for Malta).');
}

// BrowserStack 0.2.0 predates these methods in Mobilewright's driver contract.
const browserStack = browserStackDriver({
  project: 'Betsson Mobile',
  capabilities: {
    'appium:settings[allowInvisibleElements]': true,
    ...(geoLocation && { 'bstack:options': { geoLocation } }),
  },
});
const unsupported = (method: string) => async () => {
  throw new Error(`${method} is not supported by this BrowserStack driver.`);
};
const connect = browserStack.connect.bind(browserStack);
const disconnect = browserStack.disconnect.bind(browserStack);
let sessionId: string | undefined;

async function keyboardCommand(method: 'GET' | 'POST', command: string) {
  if (!sessionId) throw new Error('No active BrowserStack session for keyboard commands.');
  const response = await fetch(
    `https://hub-cloud.browserstack.com/wd/hub/session/${encodeURIComponent(sessionId)}/appium/device/${command}`,
    {
      method,
      ...(method === 'POST' && { headers: { 'Content-Type': 'application/json' }, body: '{}' }),
      signal: AbortSignal.timeout(10_000),
    },
  );
  if (!response.ok) throw new Error(`BrowserStack ${command} failed (HTTP ${response.status}).`);
  const result = await response.json() as { value: unknown };
  return result.value;
}

async function isKeyboardVisible() {
  const visible = await keyboardCommand('GET', 'is_keyboard_shown');
  if (typeof visible !== 'boolean') throw new Error('BrowserStack returned an invalid keyboard state.');
  return visible;
}

const driver = Object.assign(browserStack, {
  async connect(...args: Parameters<typeof connect>) {
    const session = await connect(...args);
    sessionId = session.deviceId;
    return session;
  },
  async disconnect() {
    try {
      await disconnect();
    } finally {
      sessionId = undefined;
    }
  },
  async fill(text: string) {
    await browserStack.clearText();
    if (text !== '') await browserStack.typeText(text);
  },
  isKeyboardVisible,
  async hideKeyboard() {
    if (!await isKeyboardVisible()) return;
    await keyboardCommand('POST', 'hide_keyboard');
    if (await isKeyboardVisible()) throw new Error('BrowserStack did not dismiss the keyboard.');
  },
  setFoldState: unsupported('setFoldState'),
  clearAppData: unsupported('clearAppData'),
});

export default defineConfig({
  ...mobilewrightSharedConfig,
  // The driver reads BROWSERSTACK_USERNAME, BROWSERSTACK_ACCESS_KEY, and BROWSERSTACK_APP.
  driver,
  projects: [{
    name: 'browserstack-android',
    use: {
      platform: 'android' as const,
      deviceType: 'real' as const,
      deviceName: /^Google Pixel 11$/,
      osVersion: '17.0',
      bundleId: 'com.betsson.android.dev',
    },
  }],
});
