import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { ALLOWED_BROWSERS, load, mockBrowser, mockEnv, unmockBrowser } from '../shared';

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

                const { default: compat } = await load<typeof import('../../../src/pages/shared/compat')>('../../../src/pages/shared/compat');

                t.mock.method(compat.action.onClicked, 'addListener', addListener);
                t.mock.module(
                    import.meta.resolve('../../../src/pages/shared/compat'),
                    {
                        exports: {
                            default: compat
                        }
                    }
                );

                const cleanup = t.mock.method(compat.runtime.onMessage, 'removeListener');

                t.mock.timers.enable({ apis: ['setTimeout'] });

                // Test
                const { default: registerPopup } = await load<typeof import('../../../src/pages/popup/background')>('../../../src/pages/popup/background');

                registerPopup();
            });

            afterEach(() => {
                unmockBrowser();
            });
        });
    }
});
