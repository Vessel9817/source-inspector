import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { load, mockEnv } from '../shared';

describe('background script', () => {
    it('registers background scripts', async (t) => {
        // Mockups
        let calls = 0;

        t.mock.module(
            import.meta.resolve('../../../src/pages/background/popup'),
            {
                exports: {
                    default: t.mock.fn(
                        () => {
                            calls++;
                        }
                    )
                }
            }
        );

        // Test
        mockEnv({}, t);
        await load<typeof import('../../../src/pages/background')>('../../../src/pages/background');
        assert.equal(calls, 1);
    });
});
