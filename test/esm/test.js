import test from 'node:test';
import assert from 'node:assert';
import { connect } from '../../lib/esm/index.mjs';

const orbitOptions = {
    args: ["--start-maximized"],
    turnstile: true,
    headless: false,
    // disableXvfb: true,
    // ignoreAllFlags:true,
    customConfig: {},
    connectOption: {
        defaultViewport: null
    },
    plugins: []
}


// test('Puppeteer Extra Plugin', async () => {
//     /*
//     Run with:
//     npm i puppeteer-extra-plugin-click-and-wait
//     */
//     const clickAndWait = await (await import('puppeteer-extra-plugin-click-and-wait')).default
//     orbitOptions.plugins = [
//         clickAndWait()
//     ]
//     const { page, browser } = await connect(orbitOptions)
//     await page.goto("https://google.com", { waitUntil: "domcontentloaded" })
//     await page.clickAndWaitForNavigation('body')
//     await browser.close()
// })

test('DrissionPage Detector', async () => {
    const { page, browser } = await connect(orbitOptions)
    await page.goto("https://web.archive.org/web/20240913054632/https://drissionpage.pages.dev/");
    await page.realClick("#detector")
    let result = await page.evaluate(() => { return document.querySelector('#isBot span').textContent.includes("not") ? true : false })
    await browser.close()
    assert.strictEqual(result, true, "DrissionPage Detector test failed!")
})

test('Brotector, a webdriver detector', async () => {
    const { page, browser } = await connect(orbitOptions)
    await page.goto("https://kaliiiiiiiiii.github.io/brotector/");
    await new Promise(r => setTimeout(r, 3000));
    let result = await page.evaluate(() => { return document.querySelector('#table-keys').getAttribute('bgcolor') })
    await browser.close()
    assert.strictEqual(result === "darkgreen", true, "Brotector, a webdriver detector test failed!")
})

test('Cloudflare WAF', async () => {
    const { page, browser } = await connect(orbitOptions)
    await page.goto("https://nopecha.com/demo/cloudflare");
    let verify = null
    let startDate = Date.now()
    while (!verify && (Date.now() - startDate) < 30000) {
        verify = await page.evaluate(() => { return document.querySelector('.link_row') ? true : null }).catch(() => null)
        await new Promise(r => setTimeout(r, 1000));
    }
    await browser.close()
    assert.strictEqual(verify === true, true, "Cloudflare WAF test failed!")
})


test('Cloudflare Turnstile', async () => {
    const { page, browser } = await connect(orbitOptions)
    await page.goto("https://2captcha.com/demo/cloudflare-turnstile");
    await page.waitForSelector('main form [type="submit"]')
    let token = null
    let startDate = Date.now()
    while (!token && (Date.now() - startDate) < 30000) {
        token = await page.evaluate(() => {
            const item = document.querySelector('[name="cf-turnstile-response"]')
            return item && item.value && item.value.length > 20 ? item.value : null
        }).catch(() => null)
        await new Promise(r => setTimeout(r, 1000));
    }
    await browser.close()
    assert.strictEqual(token !== null, true, "Cloudflare Turnstile test failed!")
})



test('Fingerprint JS Bot Detector', async () => {
    const { page, browser } = await connect(orbitOptions)
    await page.goto("https://demo.fingerprint.com/playground");
    let verdict = null
    let startDate = Date.now()
    while (!verdict && (Date.now() - startDate) < 30000) {
        verdict = await page.evaluate(() => {
            const match = document.body.innerText.match(/bot: "(\w+)"/)
            return match ? match[1] : null
        }).catch(() => null)
        await new Promise(r => setTimeout(r, 1000));
    }
    await browser.close()
    assert.strictEqual(verdict !== null && verdict !== "bad", true, "Fingerprint JS Bot Detector test failed! Result: " + verdict)
})


// If you fail this test, your ip address probably has a high spam score. Please use a mobile or clean ip address.
test('Datadome Bot Detector', async (t) => {
    const { page, browser } = await connect(orbitOptions)
    await page.goto("https://antoinevastel.com/bots/datadome");
    const check = await page.waitForSelector('nav #navbarCollapse').catch(() => null)
    await browser.close()
    assert.strictEqual(check ? true : false, true, "Datadome Bot Detector test failed! [This may also be because your ip address has a high spam score. Please try with a clean ip address.]")
})

test('Recaptcha V3 Score (hard)', async () => {
    const { page, browser } = await connect(orbitOptions)
    await page.goto("https://2captcha.com/demo/recaptcha-v3");
    await page.waitForSelector('main form [type="submit"]')
    await new Promise(r => setTimeout(r, 2000));
    await page.realClick('main form [type="submit"]')
    const result = await page.waitForSelector('main form pre code', { timeout: 30000 })
        .then(el => el.evaluate(e => JSON.parse(e.textContent)))
        .catch(() => null)
    await browser.close()
    const score = result ? result.score : null
    assert.strictEqual(Number(score) >= 0.7, true, "Recaptcha V3 Score (hard) should be >=0.7. Score Result: " + score)
})