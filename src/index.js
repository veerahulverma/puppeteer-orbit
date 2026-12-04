import { launch, Launcher } from "chrome-launcher";
import puppeteer from "rebrowser-puppeteer-core";
import "./context-lookup.js";
import { pageController } from "./page-controller.js";

// process.env.REBROWSER_PATCHES_DEBUG=1
export async function connect({
  args = [],
  headless = false,
  customConfig = {},
  proxy = {},
  turnstile = false,
  connectOption = {},
  disableXvfb = false,
  plugins = [],
  ignoreAllFlags = false,
} = {}) {
  let xvfbsession = null;
  if (headless == "auto") headless = false;

  if (process.platform === "linux" && disableXvfb === false) {
    try {
      const { default: Xvfb } = await import("xvfb");
      xvfbsession = new Xvfb({
        silent: true,
        xvfb_args: ["-screen", "0", "1920x1080x24", "-ac"],
      });
      xvfbsession.startSync();
    } catch (err) {
      console.log(
        "You are running on a Linux platform but do not have xvfb installed. The browser can be captured. Please install it with the following command\n\nsudo apt-get install xvfb\n\n" +
          err.message
      );
    }
  }

  let chromeFlags;
  if (ignoreAllFlags === true) {
    chromeFlags = [
      ...args,
      ...(headless !== false ? [`--headless=${headless}`] : []),
      ...(proxy && proxy.host && proxy.port
        ? [`--proxy-server=${proxy.host}:${proxy.port}`]
        : []),
    ];
  } else {
    // Default flags: https://github.com/GoogleChrome/chrome-launcher/blob/main/src/flags.ts
    const flags = Launcher.defaultFlags();
    // Keep MediaRouter (Cast) enabled: a Chrome without it is a known automation tell
    // (Fingerprint flags it as chromium_automation).
    const indexDisableFeatures = flags.findIndex((flag) => flag.startsWith('--disable-features='));
    if (indexDisableFeatures !== -1) {
      const kept = flags[indexDisableFeatures]
        .slice('--disable-features='.length)
        .split(',')
        .filter((feature) => feature && feature !== 'MediaRouter');
      flags[indexDisableFeatures] = '--disable-features=' + kept.join(',');
    }
    // Remove "disable-component-update" flag
    const indexComponentUpdateFlag = flags.findIndex((flag) => flag.startsWith('--disable-component-update'));
    if (indexComponentUpdateFlag !== -1) flags.splice(indexComponentUpdateFlag, 1);
    chromeFlags = [
      ...flags,
      ...withBlinkFeatureDisabled(args, "AutomationControlled"),
      ...(headless !== false ? [`--headless=${headless}`] : []),
      ...(proxy && proxy.host && proxy.port
        ? [`--proxy-server=${proxy.host}:${proxy.port}`]
        : []),
      "--no-sandbox",
      "--disable-dev-shm-usage",
    ];
  }
  const chrome = await launch({
    ignoreDefaultFlags: true,
    chromeFlags,
    ...customConfig,
  });
  let pextra = null;
  if (plugins.length > 0) {
    const { addExtra } = await import("puppeteer-extra");

    pextra = addExtra(puppeteer);

    for (const item of plugins) {
      pextra.use(item);
    }
  }

  const browser = await (pextra ? pextra : puppeteer).connect({
    browserURL: `http://127.0.0.1:${chrome.port}`,
    ...connectOption,
  });

  let [page] = await browser.pages();

  let pageControllerConfig = {
    browser,
    page,
    proxy,
    turnstile,
    xvfbsession,
    pid: chrome.pid,
    plugins,
  };

  page = await pageController({
    ...pageControllerConfig,
    chrome,
    killProcess: true,
  });

  browser.on("targetcreated", async (target) => {
    if (target.type() === "page") {
      let newPage = await target.page();
      pageControllerConfig.page = newPage;
      newPage = await pageController(pageControllerConfig);
    }
  });

  return {
    browser,
    page,
  };
}

// AutomationControlled is a Blink runtime feature: it only turns off with
// --disable-blink-features. Left on, navigator.webdriver is true whenever
// remote debugging is enabled. Chrome honours only one --disable-blink-features
// switch, so merge into the caller's if they passed one.
function withBlinkFeatureDisabled(args, feature) {
  const prefix = "--disable-blink-features=";
  const index = args.findIndex((arg) => arg.startsWith(prefix));
  if (index === -1) return [...args, prefix + feature];
  const features = args[index].slice(prefix.length).split(",").filter(Boolean);
  if (features.includes(feature)) return args;
  const merged = [...args];
  merged[index] = prefix + [...features, feature].join(",");
  return merged;
}
