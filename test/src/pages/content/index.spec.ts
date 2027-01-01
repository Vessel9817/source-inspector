import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { ALLOWED_BROWSERS, load, mockBrowser, mockDOM, mockEnv, unmockBrowser, unmockDOM } from '../../..';

describe('content script', () => {
    beforeEach(() => {
        mockDOM();
    });

    for (const BROWSER of ALLOWED_BROWSERS) {
        describe(BROWSER, () => {
            beforeEach(() => {
                mockBrowser(BROWSER);
            });

            it('closes connection on timeout', async (t) => {
                // Mockups
                mockEnv({ BROWSER: BROWSER }, t);

                const compat = await load<typeof import('../../../../src/pages/shared/compat')>(import.meta.resolve('../../../../src/pages/shared/compat'));
                const cleanup = t.mock.method(compat.content.runtime.onConnect, 'removeListener')

                t.mock.module(
                    import.meta.resolve('../../../../src/pages/shared/compat'),
                    {
                        exports: compat
                    }
                );
                t.mock.timers.enable({ apis: ['setTimeout'] });

                // Test
                await load<typeof import('../../../../src/pages/content')>(import.meta.resolve('../../../../src/pages/content'));
                t.mock.timers.runAll();

                assert.equal(cleanup.mock.callCount(), 1);
            });

            afterEach(() => {
                unmockBrowser();
            })
        });
    }

    afterEach(() => {
        unmockDOM();
    });
});
