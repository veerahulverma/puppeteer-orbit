import { ExecutionContext } from 'rebrowser-puppeteer-core/internal/cdp/ExecutionContext.js';

// rebrowser-puppeteer-core finds a page's main-world context id by resolving the
// document through an isolated world, which leaves nothing in the page. If that
// lookup fails even once, it falls back to a binding handshake that page scripts
// can notice. The usual cause is a navigation destroying the temporary world
// mid-lookup, which is transient, so retry a few times before letting it fall back.

const RETRIES = 4;
const RETRY_DELAY_MS = 100;
const TRANSIENT = /Cannot find context with specified id|No node with given id|Execution context was destroyed|Could not find node with given id/;

const proto = ExecutionContext.prototype;
const original = proto.__re__getMainWorldIdByObject;

if (typeof original === 'function' && !original.__orbitPatched) {
    const patched = async function (options) {
        for (let attempt = 0; ; attempt++) {
            try {
                return await original.call(this, options);
            } catch (error) {
                if (attempt >= RETRIES || !TRANSIENT.test(String(error && error.message))) throw error;
                process.env.REBROWSER_PATCHES_DEBUG && console.log(`[puppeteer-orbit] context lookup retry ${attempt + 1}: ${error.message}`);
                await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));
            }
        }
    };
    patched.__orbitPatched = true;
    proto.__re__getMainWorldIdByObject = patched;
}
