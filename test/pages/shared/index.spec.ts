import assert from 'node:assert/strict';
import { afterEach, describe, it, mock } from 'node:test';
import { _getMessage, load, mockBrowser, mockEnv, unmockBrowser, unmockDOM } from '../shared';

describe('Mocking utilities', () => {
    describe('_getMessage', () => {
        it('validates a message name exists', () => {
            assert.doesNotThrow(() => _getMessage('ext_name', []));
        });

        it('validates substitution count', () => {
            assert.doesNotThrow(() => _getMessage('bg_script_timeout', ['1234', '500']));
        });

        it('invalidates substitution count', () => {
            // @ts-expect-error Invalid substitution count
            assert.throws(() => _getMessage('bg_script_timeout', ['1234']));
        });
    });

    describe('load', () => {
        it('reloads modules without caching', async () => {
            const { TIME: oldTime } = await load<typeof import('./_time')>(import.meta.resolve('./_time'));
            const { TIME: newTime } = await load<typeof import('./_time')>(import.meta.resolve('./_time'));

            assert.ok(newTime > oldTime, 'Module cached');
        });

        it('resolves module paths', async (t) => {
            // Cleanup
            t.after(() => {
                t.mock.restoreAll();
            });

            // Test
            mockEnv({ NODE_ENV: 'abc' }, t);

            const env1 = await load<typeof import('../../../src/pages/shared')>(import.meta.resolve('../../../src/pages/shared'));
            const env2 = await load<typeof import('../../../src/pages/shared/index')>(import.meta.resolve('../../../src/pages/shared/index'));

            assert.equal(
                env1.NODE_ENV,
                'abc',
                'Module path affected module mockup'
            );
            assert.equal(
                env2.NODE_ENV,
                'abc',
                'Module path affected module mockup'
            );
        });
    });

    describe('mockEnv', () => {
        describe('proxies env imports', () => {
            it('in the local test scope', async (t) => {
                // Cleanup
                t.after(() => {
                    t.mock.restoreAll();
                });

                // Test
                mockEnv({ NODE_ENV: 'abc' }, t);

                const env = await load<typeof import('../../../src/pages/shared')>(import.meta.resolve('../../../src/pages/shared'));

                assert.equal(
                    env.NODE_ENV,
                    'abc',
                    'Mocked value failed to reach import'
                );
            });

            it('in the global test scope', async (t) => {
                // Cleanup
                t.after(() => {
                    mock.restoreAll();
                });

                // Test
                mockEnv({ NODE_ENV: 'abc' });;

                const env = await load<typeof import('../../../src/pages/shared')>(import.meta.resolve('../../../src/pages/shared'));

                assert.equal(
                    env.NODE_ENV,
                    'abc',
                    'Mocked value failed to reach import'
                );
            });

            it('as direct module exports', async (t) => {
                // Cleanup
                t.after(() => {
                    t.mock.restoreAll();
                });

                // Test
                mockEnv({ NODE_ENV: 'abc' }, t);

                const mod = await load<typeof import('./_export')>(import.meta.resolve('./_export'));

                assert.equal(
                    mod.NODE_ENV,
                    'abc',
                    'Mocked value failed to reach static module export'
                );
            });

            it('as module dependencies', async (t) => {
                // Cleanup
                t.after(() => {
                    t.mock.restoreAll();
                });

                // Test
                mockEnv({ NODE_ENV: 'abc' }, t);

                const mod = await load<typeof import('./_import')>(import.meta.resolve('./_import'));

                assert.equal(
                    mod.ENV_MSG,
                    'Current env: abc',
                    'Mocked value failed to reach dynamic module export'
                );
            });
        });

        it('mocks getMessage', async (t) => {
            // Cleanup
            t.after(() => {
                t.mock.restoreAll();
            });

            // Test
            mockEnv({}, t);

            const env = await load<typeof import('../../../src/pages/shared')>(import.meta.resolve('../../../src/pages/shared'));

            assert.equal(
                env.getMessage,
                _getMessage,
                'Unexpected mockup function'
            );
        });
    });

    describe('unmockBrowser', () => {
        for (const globalVar of ['chrome', 'browser'] as (keyof typeof globalThis)[]) {
            it(`unmocks ${globalVar} global`, (t) => {
                // Cleanup
                t.after(() => {
                    Reflect.deleteProperty(globalThis, globalVar);
                });

                // @ts-expect-error Dummy value
                globalThis[globalVar] = {};

                // Test
                unmockBrowser();
                assert.equal(typeof globalThis[globalVar], 'undefined');
            });
        }
    });

    describe('unmockDOM', () => {
        for (const globalVar of ['window', 'MutationObserver', 'Node'] as (keyof typeof globalThis)[]) {
            it(`unmocks ${globalVar} global`, (t) => {
                // Cleanup
                t.after(() => {
                    Reflect.deleteProperty(globalThis, globalVar);
                });

                // @ts-expect-error Dummy value
                globalThis[globalVar] = {};

                // Test
                unmockDOM();
                assert.equal(typeof globalThis[globalVar], 'undefined');
            });
        }
    });

    describe('mockBrowser', () => {
        it('mocks chrome APIs', () => {
            mockBrowser('chrome');

            // Test
            assert.equal(typeof globalThis.chrome.runtime.id, 'string');
        });

        it('mocks firefox APIs', () => {
            mockBrowser('firefox');

            // Test
            assert.equal(typeof globalThis.browser.extension.isAllowedFileSchemeAccess, 'function');
        });

        afterEach(() => {
            unmockBrowser();
        })
    });
});
