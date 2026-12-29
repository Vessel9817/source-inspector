import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { ALLOWED_BROWSERS, load, mockBrowser, unmockBrowser } from '.';

describe('cross-browser compatibility utilities', () => {
    for (const BROWSER of ALLOWED_BROWSERS) {
        describe(BROWSER, () => {
            beforeEach(() => {
                mockBrowser(BROWSER);
            });

            it('shims the Actions API', async (t) => {
                // Mockups
                let addListener;

                if (BROWSER === 'chrome') {
                    addListener = t.mock.method(globalThis.chrome.action.onClicked, 'addListener');
                }
                else {
                    addListener = t.mock.method(globalThis.browser.browserAction.onClicked, 'addListener');
                }

                // Test
                // TODO Why is `compat` receiving `typeof BROWSER === 'undefined'`?
                // Globals are set and passed appropriately
                const compat = await load<typeof import('../../../src/pages/shared/compat')>(import.meta.resolve('../../../src/pages/shared/compat'));

                compat.action.onClicked.addListener((...args) => {});

                assert.equal(
                    addListener.mock.callCount(),
                    1,
                    'Unexpected action shim'
                );
            });

            afterEach(() => {
                unmockBrowser();
            });
        });
    }
});
