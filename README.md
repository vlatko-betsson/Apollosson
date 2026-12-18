# mobilewright-poc

Mobilewright POC: run a native app login flow on a local device or a BrowserStack Android device.

## Local prerequisites

- Node.js **22.12+** (this machine has a recent Node)
- A **booted** iOS Simulator / Android Emulator, or a USB-connected device  
  Mobilewright does **not** start devices for you.
- **iOS:** Xcode + Command Line Tools  
- **Android:** JDK 11+, Android SDK (`ANDROID_HOME`, `adb` on `PATH`)

## Setup

```bash
npm install
npx mobilewright doctor
npx mobilewright devices
```

First time on iOS, install the device agent:

```bash
npx mobilewright install
```

## Configure

Edit `configs/mobilewright.local.config.ts` (the phone and the emulator):

| Field | What to set |
| --- | --- |
| `bundleId` | iOS bundle ID / Android package name |
| `deviceName` | Regex matching your device (from `npm run devices`) |
| `installApps` | Optional path to `.ipa` / `.apk` |
| `deviceType` | `'simulator'`, `'emulator'`, or `'real'` |

Screen locators live in `pages/`. Put your settings in a git-ignored `.env`: the API urls (`CUSTOMER_API_URL`, `CUSTOMER_API_URL_PROD`, `WALLET_ACCOUNT_URL`, `WALLET_TRANSFER_URL`) and the players used by `login.spec.ts` (`BETSSON_QA_*`, `BETSSON_PROD_*`). In CI, inject the same variables from the secret store; existing environment variables take precedence.

## Run

Everything is chosen with variables before the command, nothing after it:

| Variable | Values | Default |
| --- | --- | --- |
| `DEVICE` | `physical` (USB phone), `emulator`, `browserstack` | `browserstack` |
| `ENV` | `qa` or `prod` | required |
| `BRAND` | see below | `betsson-mga` |
| `FUND` | `true` or `false` | `false` |

```bash
ENV=qa DEVICE=emulator npm test login-players.spec.ts
ENV=prod npm test login-players.spec.ts            # BrowserStack

# HTML report
npm run report
```

`ENV` selects the config in `support/qa.config.ts` / `prod.config.ts` (brand, jurisdiction, market, API url variables) and the players. It does not switch the app. For QA, first select QA in Developer Options and reset the app there. For prod without a wipe, make sure the app is not still set to QA.

## BrowserStack App Automate

Run `npm ci`, then add `BROWSERSTACK_USERNAME` and `BROWSERSTACK_ACCESS_KEY` to your git-ignored `.env`. Upload the Betsson APK (package `com.betsson.android.dev`) in App Automate and set `BROWSERSTACK_APP` to its `bs://…` reference. Set `ENV=qa` or `ENV=prod` as for any other run.

The configs load `.env` if present. In CI, inject the same variables from your secret store; existing environment variables take precedence.

```bash
ENV=prod npm test login.spec.ts
```

`configs/mobilewright.browserstack.config.ts` runs the existing spec on a real Google Pixel 11 with Android 17.0. No local Android device or SDK is needed. The run prints a link to the App Automate session.

For [IP geolocation](https://www.browserstack.com/docs/ip-geolocation), set `BROWSERSTACK_GEO_LOCATION=MT` in `.env` for Malta, or use another supported two-letter country code. Leave it blank to use BrowserStack's default routing. This requires App Automate Enterprise and changes the app's network egress IP, not its GPS position or the country selected in the app.

Use a build that starts on the intended backend: `ENV=qa` does not switch a fresh cloud device to QA. The BrowserStack test does not clear app data or sign out; `BETSSON_WIPE_APP` applies only to local runs. The Mobilewright packages are pinned at `0.0.73` because the BrowserStack driver declares support for Mobilewright versions below `0.1.0`.

To debug with editor breakpoints, run the command below in a **JavaScript Debug Terminal**. The npm script uses one worker, disables retries, and gives you three minutes per test. A regular terminal won't attach the debugger.

```bash
ENV=prod npm run debug:browserstack login.spec.ts
```

## Useful scripts

| Script | Command |
| --- | --- |
| `npm test` | Run the suite |
| `npm run register` | Register a player only |
| `npm run doctor` | Check toolchain |
| `npm run devices` | List connected devices |
| `npm run report` | Open last HTML report |

## Local wipe and sign-out

The app is restarted before each test. App data is kept by default. To clear it before login and again after a successful test, set `BETSSON_WIPE_APP=1`:

```bash
BETSSON_WIPE_APP=1 ENV=prod DEVICE=emulator npm test login.spec.ts
```

`BETSSON_WIPE_APP=1` clears app data without uninstalling the app. It cannot be combined with `ENV=qa` because clearing app data resets the backend to prod. Without it, the test signs out any existing session before login and signs out again after a successful login, preserving the selected backend and other app data. `app.clearData()` is supported on Android and iOS Simulator, but not on a real iPhone.



## Players created on the run

`pages/registration.page.ts` registers players through the customer API (no UI). Set the variables before the command (`BRAND`, `ENV`, `FUND` and `DEVICE` above). The brand is a name from `support/brands.ts`: `betsson-mga`, `betsson-sga`, `betsson-pega`, `betsafe-mga`, `betsafe-sga`, `betsafe-pega`, `nordicbet-mga`, `nordicbet-sga`, `betsson-gr`, `betsson-ar-buenos-aires`, `betsson-ar-caba`, `betsson-ar-cordoba`. Prod creates a real account, and brands without `prod: true` are refused there. `FUND=true` is QA only: on prod the scenario is skipped with "You can't fund a player on prod env".

The created player is printed (email, customer ID, password).

**1. Register a player on its own** (no device, so `DEVICE` is not needed):

```bash
BRAND=betsson-mga ENV=prod FUND=false npm run register
BRAND=betsafe-mga ENV=qa FUND=true npm run register
```

**2. Register and log in as one script** (`login-players.spec.ts`):

```bash
BRAND=betsson-mga ENV=qa FUND=true DEVICE=emulator npm test login-players.spec.ts
BRAND=betsson-mga ENV=prod npm test login-players.spec.ts
```

The app still has to be on the same environment as `ENV`: `ENV` does not switch the app, and only Betsson players can log in to the Betsson app.



//BRAND=betsson-mga ENV=prod FUND=false DEVICE=browserstack npm test -g"can sign in with an unfunded player"

//BRAND=betsson-mga ENV=prod FUND=false DEVICE=browserstack npm test -- -g "can sign in with an unfunded player"

//BRAND=betsson-mga ENV=prod FUND=false DEVICE=browserstack npx mobilewright test -g "can sign in with an unfunded player"

//BRAND=betsson-mga ENV=prod FUND=false DEVICE=browserstack npx mobilewright test --config=configs/mobilewright.config.ts -g "can sign in with an unfunded player"