import { defineConfig } from 'mobilewright';
import { device } from '../support/environment';
import { mobilewrightSharedConfig } from './mobilewright.shared.ts';

const betssonApk = './apps/android/betsson.apk';

// DEVICE=physical -> the USB phone, DEVICE=emulator -> the Pixel_10 emulator.
const physical = {
  name: 'android',
  use: {
    platform: 'android' as const,
    deviceType: 'real' as const,
    // Galaxy A26 5G currently on USB
    deviceId: 'R5GYB2JVT5F',
    bundleId: 'com.betsson.android.dev',
    installApps: betssonApk,
  },
};

const emulator = {
  name: 'android',
  use: {
    platform: 'android' as const,
    deviceType: 'emulator' as const,
    // Use the ID from `npm run devices`, not the ADB serial.
    deviceId: 'Pixel_10',
    bundleId: 'com.betsson.android.dev',
    installApps: betssonApk,
  },
};

export default defineConfig({
  ...mobilewrightSharedConfig,
  projects: [device === 'emulator' ? emulator : physical],
});
