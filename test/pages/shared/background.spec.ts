import assert from 'node:assert';
import { afterEach, beforeEach, describe, it, mock } from 'node:test';
import { ALLOWED_BROWSERS, load, mockBrowser, mockEnv, unmockBrowser } from '.';

describe('background commons', () => {
    for (const BROWSER of ALLOWED_BROWSERS) {
        describe(BROWSER, () => {
            describe('testInjectionUri', () => {
                let compat: typeof import('../../../src/pages/shared/compat').default;

                beforeEach(async () => {
                    mockBrowser(BROWSER);
                    mockEnv({ BROWSER });

                    compat = (await load<typeof import('../../../src/pages/shared/compat')>('../../../src/pages/shared/compat')).default;
                });

                it('passes with HTTP URLs', async () => {
                    const background = await load<typeof import('../../../src/pages/shared/background')>('../../../src/pages/shared/background');

                    assert.strictEqual(
                        await background.testInjectionUri('http://example.com'),
                        true
                    );
                });

                it('passes with HTTPS URLs', async () => {
                    const background = await load<typeof import('../../../src/pages/shared/background')>('../../../src/pages/shared/background');

                    assert.strictEqual(
                        await background.testInjectionUri('https://example.com'),
                        true
                    );
                });

                it('fails with insufficient incognito mode permission', async (t) => {
                    // Mockups
                    compat.extension.inIncognitoContext = true;
                    compat.extension.isAllowedIncognitoAccess = () => Promise.resolve(false);

                    t.mock.module(
                        import.meta.resolve('../../../src/pages/shared/compat'),
                        {
                            exports: {
                                default: compat
                            }
                        }
                    );

                    // Test
                    const background = await load<typeof import('../../../src/pages/shared/background')>('../../../src/pages/shared/background');

                    assert.strictEqual(
                        await background.testInjectionUri('https://example.com'),
                        false
                    );
                });

                it('passes with sufficient incognito mode permission', async (t) => {
                    // Mockups
                    compat.extension.inIncognitoContext = true;
                    compat.extension.isAllowedIncognitoAccess = () => Promise.resolve(true);

                    t.mock.module(
                        import.meta.resolve('../../../src/pages/shared/compat'),
                        {
                            exports: {
                                default: compat
                            }
                        }
                    );

                    // Test
                    const background = await load<typeof import('../../../src/pages/shared/background')>('../../../src/pages/shared/background');

                    assert.strictEqual(
                        await background.testInjectionUri('https://example.com'),
                        true
                    );
                });

                it('fails with insufficient file access permission', async (t) => {
                    // Mockups
                    compat.extension.isAllowedFileSchemeAccess = () => Promise.resolve(false);

                    t.mock.module(
                        import.meta.resolve('../../../src/pages/shared/compat'),
                        {
                            exports: {
                                default: compat
                            }
                        }
                    );

                    // Test
                    const background = await load<typeof import('../../../src/pages/shared/background')>('../../../src/pages/shared/background');

                    assert.strictEqual(
                        await background.testInjectionUri('file:///C:/test.html'),
                        false
                    );
                });

                it('passes with sufficient file access permission', async (t) => {
                    // Mockups
                    compat.extension.isAllowedFileSchemeAccess = () => Promise.resolve(true);

                    t.mock.module(
                        import.meta.resolve('../../../src/pages/shared/compat'),
                        {
                            exports: {
                                default: compat
                            }
                        }
                    );

                    // Test
                    const background = await load<typeof import('../../../src/pages/shared/background')>('../../../src/pages/shared/background');

                    assert.strictEqual(
                        await background.testInjectionUri('file:///C:/test.html'),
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
