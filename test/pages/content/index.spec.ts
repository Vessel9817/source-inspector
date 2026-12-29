import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { updateAttributeCache } from '../../../src/pages/content/attributeCache';
import { ALLOWED_BROWSERS, load, mockBrowser, mockDOM, mockEnv, unmockBrowser, unmockDOM } from '../shared';

describe('content script', () => {
    beforeEach(() => {
        mockDOM();
    });

    it('reuses an id when the browser replaces an attribute node', () => {
        const cache = [{ id: 'old-id', attrName: 'data-test' }];

        const entry = updateAttributeCache(cache, 'new-id', 'DATA-TEST');

        assert.equal(entry.id, 'new-id');
        assert.deepEqual(cache, [{ id: 'new-id', attrName: 'data-test' }]);
    });

    it('tracks renamed attributes without adding a duplicate entry', () => {
        const cache = [{ id: 'attribute-id', attrName: 'data-old' }];

        const entry = updateAttributeCache(cache, 'attribute-id', 'data-new');

        assert.equal(entry.attrName, 'data-new');
        assert.deepEqual(cache, [{ id: 'attribute-id', attrName: 'data-new' }]);
    });

    for (const BROWSER of ALLOWED_BROWSERS) {
        describe(BROWSER, () => {
            beforeEach(() => {
                mockBrowser(BROWSER);
            });

            it('closes connection on timeout', async (t) => {
                // Mockups
                mockEnv({ BROWSER: BROWSER }, t);

                const { default: compat } = await import('../../../src/pages/shared/compat');
                const cleanup = t.mock.method(compat.runtime.onConnect, 'removeListener')

                t.mock.module(
                    import.meta.resolve('../../../src/pages/shared/compat'),
                    {
                        exports: {
                            default: compat
                        }
                    }
                );
                t.mock.timers.enable({ apis: ['setTimeout'] });

                // Test
                await load<typeof import('../../../src/pages/content')>('../../../src/pages/content');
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
