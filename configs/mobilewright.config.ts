import { device } from '../support/environment';

// DEVICE=physical | emulator | browserstack (default), see support/environment.ts.
// Load only the selected config: each defineConfig() registers its driver as the active one,
// so importing both would let the local config replace the BrowserStack driver (sessions would not be named).
export default device === 'browserstack'
  ? require('./mobilewright.browserstack.config.ts').default
  : require('./mobilewright.local.config.ts').default;
