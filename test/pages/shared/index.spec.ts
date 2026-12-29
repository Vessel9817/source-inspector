import assert from 'node:assert/strict';
import { describe, it, mock } from 'node:test';
import { _getMessage, load, mockEnv } from '../shared';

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
    });

    describe('mockEnv', () => {
        it('proxies env imports', async (t) => {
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

        it('mocks in the global scope', async (t) => {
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
});
