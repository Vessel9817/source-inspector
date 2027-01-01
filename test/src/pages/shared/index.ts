import assert from 'node:assert';
import { mock, type MockModuleContext, type TestContext } from 'node:test';

// Be VERY intentional about importing from outside src/ and test/
import type { BrowserName } from '../../../../webpack/validators';
export { ALLOWED_BROWSERS } from '../../../../webpack/validators';

// Doesn't actually need to be the default locale,
// just needs to contain all message keys
const defaultLocale = {
    ...await import('../../../../_locales/en/messages.json'),
    $schema: undefined // Ignore
} as Record<string, { placeholders?: object } | undefined>;

/**
 * Asserts that the i18n message exists
 * and has the appropriate number of substitution arguments
 * @param messageName The message key
 * @param substitutions The text to substitute
 * @returns A blank message
 */
export const _getMessage: typeof import('../../../../src/pages/shared')['getMessage'] = (messageName, substitutions) => {
    assert.ok(
        messageName in defaultLocale,
        `Locale message for key "${messageName}" missing`
    );

    const msg = defaultLocale[messageName];
    const expectedSubs = Object.keys(msg?.placeholders ?? {}).length;

    assert.ok(
        substitutions.length === expectedSubs,
        `Locale message for key ${messageName} has ${expectedSubs}, got: ${substitutions.length}`
    );

    return '';
};

/**
 * Mocks the shared env module with test APIs.
 * Inherits default values of environment variables.
 * @param exports APIs or environment variables to override
 * @param t The test context, for mocking APIs
 */
export function mockEnv(
    exports?: Partial<typeof import('../../../../src/pages/shared')>,
    t?: TestContext
): MockModuleContext {
    return (t ? t.mock : mock).module(
        import.meta.resolve('../../../../src/pages/shared'),
        {
            exports: {
                getMessage: _getMessage,
                ...exports
            }
        }
    );
}

/**
 * Load a module. Useful for reloading modules after external module mockups.
 * @param path The module path. Should be fully qualified with `import.meta.resolve`.
 */
export async function load<T>(path: Readonly<string>): Promise<T> {
    // Query string invalidates module cache
    return await import(`${path}?${crypto.randomUUID()}`);
}

/**
 * Mocks extension globals with no-op APIs and dummy values.
 * @see {@link unmockBrowser}
 */
export function mockBrowser(browserName: BrowserName): void {
    const id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';

    // General extension APIs
    globalThis.browser = {
        extension: {
            isAllowedFileSchemeAccess: (...args) => Promise.resolve(false),
            isAllowedIncognitoAccess: (...args) => Promise.resolve(false)
        }
    } as typeof browser;
    globalThis.chrome = {
        extension: {
            inIncognitoContext: false
        },
        i18n: {
            getMessage: _getMessage
        },
        runtime: {
            id,
            getURL: (path) => {
                return browserName === 'chrome'
                    ? `chrome-extension://${id}/${path}`
                    : `moz-extension://${id}/${path}`
            },
            onConnect: {
                addListener: (...args) => {},
                removeListener: (...args) => {}
            },
            onMessage: {
                addListener: (...args) => {},
                removeListener: (...args) => {}
            },
            sendMessage: (...args) => {}
        },
        scripting: {
            ExecutionWorld: {
                ISOLATED: 'isolated' as const,
            } as unknown,
            executeScript: (...args) => {},
        },
        tabs: {
            connect: (...args) => {
                return {
                    disconnect: () => {},
                    onDisconnect: {
                        addListener: () => {}
                    },
                    onMessage: {
                        addListener: () => {}
                    }
                } as unknown;
            },
            create: (...args) => {},
            sendMessage: (...args) => {}
        },
        windows: {
            create: (...args) => {}
        }
    } as typeof chrome;

    // Browser- or version-specific extension APIs
    if (browserName === 'chrome') {
        // MV3
        globalThis.chrome = {
            ...globalThis.chrome,
            action: {
                onClicked: {
                    addListener: (...args) => {}
                }
            } as typeof chrome.action
        };
    }
    else {
        // MV2
        globalThis.browser = {
            ...globalThis.browser,
            browserAction: {
                onClicked: {
                    addListener: (...args) => {}
                }
            }
        } as typeof browser;
    }
}

/**
 * Deletes the mocked extension globals.
 * @see {@link mockBrowser}
 */
export function unmockBrowser(): void {
    Reflect.deleteProperty(globalThis, 'browser');
    Reflect.deleteProperty(globalThis, 'chrome');
}

/**
 * Mocks DOM globals with no-op APIs and dummy values.
 * @implNote APIs and objects are partial. Any new APIs used should be added.
 * @see {@link unmockDOM}
 */
export function mockDOM(): void {
    /**
     * Minimum Chrome version: 1
     * Minimum Firefox version: 1
     * Minimum Firefox for Android version: 4
     */
    globalThis.window = {
        /**
         * Minimum Chrome version: *1
         * Minimum Firefox version: *1
         * Minimum Firefox for Android version: *6
         */
        addEventListener: (...args: Parameters<Window['addEventListener']>) => {},
        /**
         * Minimum Chrome version: *1
         * Minimum Firefox version: *1
         * Minimum Firefox for Android version: *6
         */
        removeEventListener: (...args: Parameters<Window['removeEventListener']>) => {}
    } as Window & typeof globalThis;

    /**
     * Minimum Chrome version: 26
     * Minimum Firefox version: 14
     * Minimum Firefox for Android version: 14
     */
    const _MutationObserver = Object.create({});

    /**
     * Minimum Chrome version: 26*
     * Minimum Firefox version: 14*
     * Minimum Firefox for Android version: 14
     */
    _MutationObserver.constructor = (callback: MutationCallback) => {
        return {
            /**
             * Minimum Chrome version: 18
             * Minimum Firefox version: 14
             * Minimum Firefox for Android version: 14
             */
            disconnect: () => {},
            /**
             * Minimum Chrome version: 18*
             * Minimum Firefox version: 14*
             * Minimum Firefox for Android version: *14
             */
            observe: (...args: Parameters<MutationObserver['observe']>) => {}
        };
    };

    globalThis.MutationObserver = _MutationObserver;

    /**
     * Minimum Chrome version: 1
     * Minimum Firefox version: 1
     * Minimum Firefox for Android version: 4
     */
    const _Node = Object.create({});

    /**
     * Minimum Chrome version: 1
     * Minimum Firefox version: 1
     * Minimum Firefox for Android version: 4
     */
    _Node.ELEMENT_NODE = 1;
    /**
     * Minimum Chrome version: 1
     * Minimum Firefox version: 1
     * Minimum Firefox for Android version: 4
     */
    _Node.ATTRIBUTE_NODE = 2;
    /**
     * Minimum Chrome version: 1
     * Minimum Firefox version: 1
     * Minimum Firefox for Android version: 4
     */
    _Node.TEXT_NODE = 3;
    /**
     * Minimum Chrome version: 1
     * Minimum Firefox version: 1
     * Minimum Firefox for Android version: 4
     */
    _Node.CDATA_SECTION_NODE = 4;
    /**
     * Minimum Chrome version: 1
     * Minimum Firefox version: 1
     * Minimum Firefox for Android version: 4
     */
    _Node.ENTITY_REFERENCE_NODE = 5;
    /**
     * Minimum Chrome version: 1
     * Minimum Firefox version: 1
     * Minimum Firefox for Android version: 4
     */
    _Node.ENTITY_NODE = 6;
    /**
     * Minimum Chrome version: 1
     * Minimum Firefox version: 1
     * Minimum Firefox for Android version: 4
     */
    _Node.PROCESSING_INSTRUCTION_NODE = 7;
    /**
     * Minimum Chrome version: 1
     * Minimum Firefox version: 1
     * Minimum Firefox for Android version: 4
     */
    _Node.COMMENT_NODE = 8;
    /**
     * Minimum Chrome version: 1
     * Minimum Firefox version: 1
     * Minimum Firefox for Android version: 4
     */
    _Node.DOCUMENT_NODE = 9;
    /**
     * Minimum Chrome version: 1
     * Minimum Firefox version: 1
     * Minimum Firefox for Android version: 4
     */
    _Node.DOCUMENT_TYPE_NODE = 10;
    /**
     * Minimum Chrome version: 1
     * Minimum Firefox version: 1
     * Minimum Firefox for Android version: 4
     */
    _Node.DOCUMENT_FRAGMENT_NODE = 11;
    /**
     * Minimum Chrome version: 1
     * Minimum Firefox version: 1
     * Minimum Firefox for Android version: 4
     */
    _Node.NOTATION_NODE = 12;
    globalThis.Node = _Node;
}

/**
 * Deletes the mocked DOM globals.
 * @see {@link mockDOM}
 */
export function unmockDOM(): void {
    Reflect.deleteProperty(globalThis, 'window');
    Reflect.deleteProperty(globalThis, 'MutationObserver');
    Reflect.deleteProperty(globalThis, 'Node');
}
