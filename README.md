<br/>
<p align="center">
  <h3 align="center">Puppeteer Orbit</h3>

  <p align="center">
    This package prevents Puppeteer from being detected as a bot in services like Cloudflare and allows you to pass captchas without any problems. It behaves like a real browser.
  </p>
</p>

<p align="center">
<video src='https://github.com/user-attachments/assets/5dddca09-6941-42e9-9427-5c666632483f'/>
</p>

<p align="center">
  <img src="https://img.shields.io/github/contributors/veerahulverma/puppeteer-orbit?color=dark-green" alt="Contributors" />
  <img src="https://img.shields.io/github/forks/veerahulverma/puppeteer-orbit?style=social" alt="Forks" />
  <img src="https://img.shields.io/github/stars/veerahulverma/puppeteer-orbit?style=social" alt="Stargazers" />
  <img src="https://img.shields.io/github/issues/veerahulverma/puppeteer-orbit" alt="Issues" />
  <img src="https://img.shields.io/github/license/veerahulverma/puppeteer-orbit" alt="License" />
</p>

## Installation

If you are using a Linux operating system, xvfb must be installed for the library to work correctly.

```bash
npm i puppeteer-orbit
```

if you are using linux:

```bash
sudo apt-get install xvfb
```

## Include

### CommonJS

```js
const { connect } = require("puppeteer-orbit");

const start = async () => {
  const { page, browser } = await connect();
};
```

### Module

```js
import { connect } from "puppeteer-orbit";

const { page, browser } = await connect();
```

## Usage

```js
const { connect } = require("puppeteer-orbit");

async function test() {
  const { browser, page } = await connect({
    headless: false,

    args: [],

    customConfig: {},

    turnstile: true,

    connectOption: {},

    disableXvfb: false,
    ignoreAllFlags: false,
    // proxy:{
    //     host:'<proxy-host>',
    //     port:'<proxy-port>',
    //     username:'<proxy-username>',
    //     password:'<proxy-password>'
    // }
  });
  await page.goto("<url>");
}

test();
```

**headless**: The default value is false. Values such as “new”, true, “shell” can also be sent, but it works most stable when false is used.

**args:** If there is an additional flag you want to add when starting Chromium, you can send it with this string.
Supported flags: https://github.com/GoogleChrome/chrome-launcher/blob/main/docs/chrome-flags-for-tools.md

**customConfig:** https://github.com/GoogleChrome/chrome-launcher The browser is initialized with this library. What you send with this object is added as a direct initialization argument. You should use the initialization values in this repo. You should set the userDataDir option here and if you want to specify a custom chrome path, you should set it with the chromePath value.

**turnstile:** Cloudflare Turnstile automatically clicks on Captchas if set to true

**connectOption:** The variables you send when connecting to chromium created with puppeteer.connect are added

**disableXvfb:** In Linux, when headless is false, a virtual screen is created and the browser is run there. You can set this value to true if you want to see the browser.

**ignoreAllFlags** If true, all initialization arguments are overridden. This includes the let's get started page that appears on the first load.

## How to Install Puppeteer-extra Plugins?

Some plugins, such as puppeteer-extra-plugin-anonymize-ua, may cause you to be detected. You can use the plugin installation test in the library's test file to see if it will cause you to be detected.

The following is an example of installing a plugin. You can install other plugins in the same way as this example.

```bash
npm i puppeteer-extra-plugin-click-and-wait
```

```js
const test = require("node:test");
const assert = require("node:assert");
const { connect } = require("puppeteer-orbit");

test("Puppeteer Extra Plugin", async () => {
  const { page, browser } = await connect({
    args: ["--start-maximized"],
    turnstile: true,
    headless: false,
    // disableXvfb: true,
    customConfig: {},
    connectOption: {
      defaultViewport: null,
    },
    plugins: [require("puppeteer-extra-plugin-click-and-wait")()],
  });
  await page.goto("https://google.com", { waitUntil: "domcontentloaded" });
  await page.clickAndWaitForNavigation("body");
  await browser.close();
});
```

## Support Us

This library is completely open source and actively maintained. If it helps you, please star the repo (https://github.com/veerahulverma/puppeteer-orbit) and report problems in its issues.

## Quick Questions and Answers

### I Cannot Access Functions in Window Object What Should I Do?

This problem is probably caused by the runtime being closed by the rebrowser used.
You can access the value you want by adding JavaScript to the page source, for example with puppeteer-intercept-and-modify-requests. If you know how to write a Chrome extension, you can also use one.

### page.setViewport method is not working, what should I do?

As with the initialization arguments in the test module, you can set the defaultViewport in connectOption. If you set null, it will take up as much space as the width of the Browser.

### Does the library have any known detection problems?

using puppeteer-core patched with rebrowser. Tested with the challenging sites in the test file in headless false mode and passed with flying colors. The only known issue is that the mouse screeenX does not match the mouse position. This has been patched in the library.

The ghost-cursor is included in the library. (see [pageController.js](lib/cjs/module/pageController.js)) You can use ghost-cursor with page.realCursor. page.click It is recommended to use page.realClick instead of page.click.

### What Makes This Library Special?

This library lets you launch and use Chrome in its most natural state. It tries to get the best results with minimal patching. Thanks to @nwebson who fixed the Runtime.enable issue from this point. If using rebrowser solves your problem, I don't recommend using Puppeteer Orbit.

Puppeteer Orbit does not give you full control over launching. It launches Chrome with Chrome launcher and connects to it with rebrowser.

### Why can't I pass Recaptcha v3?

https://stackoverflow.com/questions/52546045/how-to-pass-recaptcha-v3

Please see the answers in the link above. When there is no Google session, no matter how good your browser is, recaptcha identifies you as a bot. It is a common problem.

## License

Distributed under the MIT License. See [LICENSE](LICENSE.md) for more information.

## Thank You

**Contributions to the current version**

- **rebrowser™** - [rebrowser™](https://github.com/rebrowser) - _Created a patch pack for Runtime, which left many traces behind. Since Runtime was not used, most problems were solved. TargetFilter, which was used in the past and caused many problems, was switched to this patch. The Puppeteer-core library was patched and added to this repo. A lot of good bot detection systems are not caught thanks to rebrowser. Please star the rebrowser repo. Thank you. (https://github.com/rebrowser/rebrowser-patches)_

- **Skill Issue™** - [TheFalloutOf76](https://github.com/TheFalloutOf76) - _He realized that mouse movements could not be simulated accurately and created a solution for this. His solution is used in this library. (https://github.com/TheFalloutOf76/CDP-bug-MouseEvent-.screenX-.screenY-patcher)_

## Disclaimer of Liability

No responsibility is accepted for the use of this software. This software is intended for educational and informational purposes only. Users should use this software at their own risk. The developer cannot be held liable for any damages that may result from the use of this software.

This software is not intended to bypass Cloudflare Captcha or any other security measure. It must not be used for malicious purposes. Malicious use may result in legal consequences.

This software is not officially endorsed or guaranteed. Users can visit the GitHub page to report bugs or contribute to the software, but they are not entitled to make any claims or request service fixes.

By using this software, you agree to this disclaimer.
