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

            it('shims the Actions API', async (t) => {
                // Mockups
                let action;

                if (BROWSER === 'chrome') {
                    action = t.mock.method(globalThis.chrome.action.onClicked, 'addListener');
                }
                else {
                    action = t.mock.method(globalThis.browser.browserAction.onClicked, 'addListener');
                }

                // Test
                const compat = await load<typeof import('../../../src/pages/shared/compat')>(import.meta.resolve('../../../src/pages/shared/compat'));

                compat.action.onClicked.addListener((...args) => {});

                assert.equal(action.mock.callCount(), 1, 'Unexpected action shim');
            });

            afterEach(() => {
                unmockBrowser();
            });
        });
    }
});
