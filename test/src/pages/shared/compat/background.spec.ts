import assert from 'node:assert';
import { afterEach, beforeEach, describe, it, mock } from 'node:test';
import { ALLOWED_BROWSERS, load, mockBrowser, mockEnv, unmockBrowser } from '../../../..';

describe('background compatibility utilities', () => {
    for (const BROWSER of ALLOWED_BROWSERS) {
        describe(BROWSER, () => {
            describe('testInjectionUri', () => {
                let compat: typeof import('../../../../../src/pages/shared/compat');

                beforeEach(async () => {
                    mockBrowser(BROWSER);
                    mockEnv({ BROWSER });

                    compat = (await load<typeof import('../../../../../src/pages/shared/compat')>(import.meta.resolve('../../../../../src/pages/shared/compat')));
                });

                it('passes with HTTP URLs', async () => {
                    assert.strictEqual(
                        await compat.background.custom.testInjectionUri('http://example.com'),
                        true
                    );
                });

                it('passes with HTTPS URLs', async () => {
                    assert.strictEqual(
                        await compat.background.custom.testInjectionUri('https://example.com'),
                        true
                    );
                });

                it('fails with insufficient incognito mode permission', async (t) => {
                    // Mockups
                    t.mock.property(compat.background.extension, 'inIncognitoContext', true);
                    t.mock.method(compat.background.extension, 'isAllowedIncognitoAccess', () => Promise.resolve(false));

                    // Test
                    assert.strictEqual(
                        await compat.background.custom.testInjectionUri('https://example.com'),
                        false
                    );
                });

                it('passes with sufficient incognito mode permission', async (t) => {
                    // Mockups
                    t.mock.property(compat.background.extension, 'inIncognitoContext', true);
                    t.mock.method(compat.background.extension, 'isAllowedIncognitoAccess', () => Promise.resolve(true));

                    // Test
                    assert.strictEqual(
                        await compat.background.custom.testInjectionUri('https://example.com'),
                        true
                    );
                });

                it('fails with insufficient file access permission', async (t) => {
                    // Mockups
                    t.mock.method(compat.background.extension, 'isAllowedFileSchemeAccess', () => Promise.resolve(false));

                    // Test
                    assert.strictEqual(
                        await compat.background.custom.testInjectionUri('file:///C:/test.html'),
                        false
                    );
                });

                it('passes with sufficient file access permission', async (t) => {
                    // Mockups
                    t.mock.method(compat.background.extension, 'isAllowedFileSchemeAccess', () => Promise.resolve(true));

                    // Test
                    assert.strictEqual(
                        await compat.background.custom.testInjectionUri('file:///C:/test.html'),
                        true
                    );
                });

                afterEach(() => {
                    mock.reset();
                    unmockBrowser();
                });
            });
        });
    }
});
