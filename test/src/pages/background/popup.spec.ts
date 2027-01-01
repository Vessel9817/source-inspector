import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { ALLOWED_BROWSERS, load, mockBrowser, mockEnv, unmockBrowser } from '../../..';

describe('popup background script', () => {
    for (const BROWSER of ALLOWED_BROWSERS) {
        describe(BROWSER, () => {
            beforeEach(async () => {
                mockBrowser(BROWSER);
            });

            it('closes connection on timeout', async (t) => {
                // Mockups
                function addListener(
                    listener: (
                        tab: browser.tabs.Tab,
                        info?: browser.action.OnClickData
                    ) => Promise<void>
                ): void {
                    const tab = {
                        id: 1,
                        url: 'https://example.com'
                    } as browser.tabs.Tab;

                    listener(tab).then(() => {
                        t.mock.timers.runAll();
                        assert.equal(cleanup.mock.callCount(), 1);
                    });
                };

                mockEnv({ BROWSER }, t);

                const compat = await load<typeof import('../../../../src/pages/shared/compat')>(import.meta.resolve('../../../../src/pages/shared/compat'));

                t.mock.method(compat.background.action.onClicked, 'addListener', addListener);
                t.mock.module(
                    import.meta.resolve('../../../../src/pages/shared/compat'),
                    {
                        exports: compat
                    }
                );

                const cleanup = t.mock.method(compat.background.runtime.onMessage, 'removeListener');

                t.mock.timers.enable({ apis: ['setTimeout'] });

                // Test
                const { default: registerPopup } = await load<typeof import('../../../../src/pages/background/popup')>(import.meta.resolve('../../../../src/pages/background/popup'));

                registerPopup();
            });

            afterEach(() => {
                unmockBrowser();
            });
        });
    }
});
