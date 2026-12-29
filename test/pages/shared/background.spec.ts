import assert from 'node:assert';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { ALLOWED_BROWSERS, load, mockBrowser, unmockBrowser } from '.';

describe('background commons', () => {
    for (const BROWSER of ALLOWED_BROWSERS) {
        describe(BROWSER, () => {
            describe('testInjectionUri', () => {
                let background: typeof import('../../../src/pages/shared/background');

                beforeEach(async () => {

                    mockBrowser(BROWSER);

                    background = await load('../../../src/pages/shared/background');
                });

                it('passes with HTTP URLs', async () => {
                    assert.strictEqual(
                        await background.testInjectionUri('http://example.com'),
                        true
                    );
                });

                it('passes with HTTPS URLs', async () => {
                    assert.strictEqual(
                        await background.testInjectionUri('https://example.com'),
                        true
                    );
                });

                it('fails with insufficient incognito mode permission', async () => {
                    globalThis.chrome.extension = {
                        ...globalThis.chrome.extension,
                        inIncognitoContext: true
                    };
                    globalThis.browser.extension.isAllowedIncognitoAccess = () => Promise.resolve(false);

                    assert.strictEqual(
                        await background.testInjectionUri('https://example.com'),
                        false
                    );
                });

                it('passes with sufficient incognito mode permission', async () => {
                    globalThis.chrome.extension = {
                        ...globalThis.chrome.extension,
                        inIncognitoContext: true
                    };
                    globalThis.browser.extension.isAllowedIncognitoAccess = () => Promise.resolve(true);

                    assert.strictEqual(
                        await background.testInjectionUri('https://example.com'),
                        true
                    );
                });

                it('fails with insufficient file access permission', async () => {
                    globalThis.browser.extension.isAllowedFileSchemeAccess = () => Promise.resolve(false);

                    assert.strictEqual(
                        await background.testInjectionUri('file:///C:/test.html'),
                        false
                    );
                });

                it('passes with sufficient file access permission', async () => {
                    globalThis.browser.extension.isAllowedFileSchemeAccess = () => Promise.resolve(true);

                    assert.strictEqual(
                        await background.testInjectionUri('file:///C:/test.html'),
                        true
                    );
                });

                afterEach(() => {
                    unmockBrowser();
                });
            });
        });
    }
});
