# Puppeteer Orbit

Drive a real Chrome with Puppeteer without looking like a bot.

Puppeteer Orbit launches your installed Chrome with natural settings and connects to it through a patched Puppeteer that hides the usual automation traces. You get a normal Puppeteer `browser` and `page`, plus human-like mouse movement and automatic Cloudflare Turnstile clicking.

[![npm](https://img.shields.io/npm/v/puppeteer-orbit)](https://www.npmjs.com/package/puppeteer-orbit)
[![license](https://img.shields.io/npm/l/puppeteer-orbit)](LICENSE.md)
[![node](https://img.shields.io/node/v/puppeteer-orbit)](package.json)

## Features

- **Real Chrome, real fingerprint.** Uses the Chrome installed on the machine instead of a bundled Chromium.
- **No automation flags.** `navigator.webdriver` is `false`, and the launch flags avoid known giveaways.
- **Quiet CDP.** Built on `rebrowser-puppeteer-core`, which avoids the `Runtime.enable` leak most bot detectors look for.
- **Human mouse.** `page.realClick()` and `page.realCursor` move along natural paths (ghost-cursor).
- **Turnstile.** Optionally finds and clicks Cloudflare Turnstile checkboxes for you.
- **Puppeteer-extra plugins.** Pass any compatible plugin with `plugins: [...]`.
- **ESM and CommonJS.** `import` or `require`, with TypeScript types included.

## Requirements

- Node.js **22.12** or newer
- Google Chrome installed
- Linux only: `xvfb` for a virtual display when running without a screen

```bash
sudo apt-get install xvfb
```

## Install

```bash
npm i puppeteer-orbit
```

## Quick start

```js
import { connect } from "puppeteer-orbit";

const { browser, page } = await connect({ turnstile: true });

await page.goto("https://example.com");
await page.realClick("a");

await browser.close();
```

CommonJS works too:

```js
const { connect } = require("puppeteer-orbit");
```

## Options

All options are optional.

| Option | Default | Description |
| --- | --- | --- |
| `headless` | `false` | `false` is the most reliable. `true`, `"new"` and `"shell"` are also accepted. |
| `args` | `[]` | Extra Chrome flags. See the [flag list](https://github.com/GoogleChrome/chrome-launcher/blob/main/docs/chrome-flags-for-tools.md). |
| `customConfig` | `{}` | Passed to [chrome-launcher](https://github.com/GoogleChrome/chrome-launcher). Use `chromePath` for a custom Chrome and `userDataDir` for a persistent profile. |
| `connectOption` | `{}` | Passed to `puppeteer.connect()`. For example, `{ defaultViewport: null }` uses the full window size. |
| `turnstile` | `false` | Automatically clicks Cloudflare Turnstile checkboxes. |
| `proxy` | `{}` | `{ host, port, username?, password? }` |
| `plugins` | `[]` | puppeteer-extra plugins. |
| `disableXvfb` | `false` | Linux: show the browser instead of using a virtual display. |
| `ignoreAllFlags` | `false` | Launch with only your `args` and none of Orbit's default flags. |

### Proxy

```js
const { browser, page } = await connect({
  proxy: { host: "127.0.0.1", port: 8080, username: "user", password: "pass" },
});
```

### Human-like mouse

```js
await page.realClick("#submit");        // move along a natural path, then click
await page.realCursor.move("#menu");    // full ghost-cursor API
```

Prefer `page.realClick()` over `page.click()`, which teleports the mouse.

### Puppeteer-extra plugins

```bash
npm i puppeteer-extra-plugin-click-and-wait
```

```js
import clickAndWait from "puppeteer-extra-plugin-click-and-wait";

const { page } = await connect({ plugins: [clickAndWait()] });
await page.goto("https://example.com");
await page.clickAndWaitForNavigation("a");
```

Some plugins (for example `puppeteer-extra-plugin-anonymize-ua`) make you easier to detect. Check them with the detector tests below.

## Project layout

```
src/
  index.js            connect(): launches Chrome and connects Puppeteer
  page-controller.js  per-page setup: cursor, Turnstile, proxy auth, cleanup
  turnstile.js        Turnstile checkbox finder
  context-lookup.js   keeps rebrowser's context lookup invisible to pages
  index.d.ts          TypeScript types
test/
  exports.test.js     fast checks that import and require work
  detectors.test.js   live checks against public bot-detection pages
```

## Tests

```bash
npm test                 # fast, no browser
npm run test:detectors   # opens Chrome and visits public detector pages
```

The detector suite checks Cloudflare Turnstile and reCAPTCHA v3 (2captcha demos), Cloudflare WAF, DataDome, Fingerprint, Brotector and the DrissionPage detector. Results depend on your IP address. Datacenter or flagged IPs, and running the suite many times in a row, can cause failures that have nothing to do with the code.

## FAQ

**`page.setViewport()` has no effect.**
Set the viewport when connecting: `connect({ connectOption: { defaultViewport: null } })` fills the window, or pass a size.

**My reCAPTCHA v3 score is low.**
reCAPTCHA v3 scores the whole session. Without a signed-in Google profile, or after many automated visits from the same IP, scores drop no matter how clean the browser is. A persistent `userDataDir` helps.

## Built with

- [rebrowser-puppeteer-core](https://github.com/rebrowser/rebrowser-patches): Puppeteer patched against CDP detection
- [chrome-launcher](https://github.com/GoogleChrome/chrome-launcher): finds and launches Chrome
- [ghost-cursor](https://github.com/Xetera/ghost-cursor): human-like mouse movement

## Responsible use

Use Puppeteer Orbit for testing, research and automation you are allowed to perform. Respect the terms of the sites you visit. The software is provided as-is, without warranty. See [LICENSE](LICENSE.md).
