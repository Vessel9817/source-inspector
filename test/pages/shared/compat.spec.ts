import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { load, mockBrowser, unmockBrowser } from '../shared';

// Be VERY intentional about importing from outside src/ and test/
import { ALLOWED_BROWSERS } from '../../../webpack/validators';

describe('cross-browser compatibility utilities', () => {
    for (const BROWSER of ALLOWED_BROWSERS) {
        describe(BROWSER, () => {
            beforeEach(() => {
                mockBrowser(BROWSER);
            });

            it('closes connection on timeout', async (t) => {
                // Mockups
                const action = Symbol();

                if (BROWSER === 'chrome') {
                    // @ts-expect-error Dummy value
                    globalThis.chrome.action = action;
                }
                else {
                    // @ts-expect-error Dummy value
                    globalThis.browser.browserAction = action;
                }

                // Test
                const compat = await load<typeof import('../../../src/pages/shared/compat')>('../../../src/pages/shared/compat');

                assert.ok(Object.is(compat.action, action));
            });

            afterEach(() => {
                unmockBrowser();
            });
        });
    }
});
