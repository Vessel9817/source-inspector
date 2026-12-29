import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { _getMessage } from '../shared';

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
});
