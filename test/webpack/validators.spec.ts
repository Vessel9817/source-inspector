import { describe, it } from 'node:test';
import * as validators from '../../webpack/validators';
import assert from 'node:assert/strict';

describe('Validation utilities', () => {
    describe('browser', () => {
        it('fails on non-string input', () => {
            assert.throws(() => validators.browser({}));
        });

        it('fails on unexpected string input', () => {
            assert.throws(() => validators.browser('fake'));
        });

        it('passes on valid input', () => {
            assert.doesNotThrow(() => validators.browser('firefox'));
        });
    });

    describe('nodeEnv', () => {
        it('fails on non-string input', () => {
            assert.throws(() => validators.nodeEnv({}));
        });

        it('fails on unexpected string input', () => {
            assert.throws(() => validators.nodeEnv('fake'));
        });

        it('passes on valid input', () => {
            assert.doesNotThrow(() => validators.nodeEnv('production'));
        });
    });

    describe('version', () => {
        it('fails on non-string input', () => {
            assert.throws(() => validators.version({}));
        });

        it('fails on semver-noncompliant input', () => {
            assert.throws(() => validators.version('1.2.3.4.5'));
        });

        it('passes on valid input', () => {
            assert.doesNotThrow(() => validators.version('1.2.3-rc.1'));
        });
    });

    describe('port', () => {
        it('fails on non-numeric input', () => {
            assert.throws(() => validators.port({}));
        });

        it('fails on too small input', () => {
            assert.throws(() => validators.port(-1));
        });

        it('fails on too large input', () => {
            assert.throws(() => validators.port(65536));
        });

        it('passes on valid input', () => {
            assert.doesNotThrow(() => validators.port(3000));
        });
    });

    describe('string', () => {
        it('fails on non-string input', () => {
            assert.throws(() => validators.string({}));
        });

        it('passes on valid input', () => {
            assert.doesNotThrow(() => validators.string(''));
        });
    });

    describe('optional', () => {
        it('passes on undefined', () => {
            assert.doesNotThrow(() => validators.optional(undefined, () => assert.fail()));
        });

        it('fails on invalid input', () => {
            assert.throws(() => validators.optional(false, (x) => assert.ok(x)));
        });

        it('passes on valid input', () => {
            assert.doesNotThrow(() => validators.optional(true, (x) => assert.ok(x)));
        });
    });
});
