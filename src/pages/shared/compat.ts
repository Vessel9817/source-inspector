/**
 * Cross-browser compatibility utilities
 */

const _action = (typeof browser !== 'undefined' && browser.browserAction)
    || (typeof chrome !== 'undefined' && chrome.action)
    || undefined;

const _windows = {
    /**
     * Minimum Chrome version: *5
     * Minimum Firefox version: *52
     */
    create: chrome.windows.create
};

const compat = {
    /**
     * @implNote Not available in content scripts
     */
    action: {
        /**
         * Minimum Chrome version: 88
         * Minimum Firefox version: *45
         * Minimum Firefox for Android version: *55
         */
        onClicked: _action?.onClicked!,
    },
    extension: {
        /**
         * Minimum Chrome version: 12
         * Minimum Firefox version: *48
         * Minimum Firefox for Android version: *48
         */
        isAllowedFileSchemeAccess: browser.extension.isAllowedFileSchemeAccess,
        /**
         * Minimum Chrome version: 12
         * Minimum Firefox version: 48
         * Minimum Firefox for Android version: 48
         */
        isAllowedIncognitoAccess: browser.extension.isAllowedIncognitoAccess,
        /**
         * Minimum Chrome version: 7
         * Minimum Firefox version: 45
         * Minimum Firefox for Android version: 48
         */
        inIncognitoContext: chrome.extension.inIncognitoContext,
    },
    i18n: {
        /**
         * Minimum Chrome version: 17
         * Minimum Firefox version: *45
         * Minimum Firefox for Android version: 48
         */
        getMessage: chrome.i18n.getMessage,
    },
    runtime: {
        /**
         * Minimum Chrome version: 22
         * Minimum Firefox version: 45
         * Minimum Firefox for Android version: 48
         */
        id: chrome.runtime.id,
        /**
         * Minimum Chrome version: 22
         * Minimum Firefox version: 45
         * Minimum Firefox for Android version: 48
         */
        getURL: chrome.runtime.getURL,
        /**
         * Minimum Chrome version: 26
         * Minimum Firefox version: 45
         * Minimum Firefox for Android version: 48
         */
        onConnect: chrome.runtime.onConnect,
        /**
         * Minimum Chrome version: 26
         * Minimum Firefox version: 45
         * Minimum Firefox for Android version: 48
         */
        onMessage: chrome.runtime.onMessage,
        /**
         * Minimum Chrome version: 26
         * Minimum Firefox version: 45
         * Minimum Firefox for Android version: 48
         */
        sendMessage<M = any, R = any>(
            extensionId: string | undefined | null,
            message: M,
            options?: chrome.runtime.MessageOptions,
        ): Promise<R> {
            // Currently, Firefox can only have one async sender/receiver
            return new Promise((resolve) => {
                chrome.runtime.sendMessage(extensionId, message, options, resolve)
            });
        },
    },
    scripting: {
        /**
         * Minimum Chrome version: *102
         * Minimum Firefox version: *102
         * Minimum Firefox for Android version: *102
         */
        executeScript: chrome.scripting.executeScript,
        /**
         * Minimum Chrome version: *102
         * Minimum Firefox version: *102
         * Minimum Firefox for Android version: *102
         */
        ExecutionWorld: chrome.scripting.ExecutionWorld,
    },
    tabs: {
        /**
         * Minimum Chrome version: *26
         * Minimum Firefox version: *45
         * Minimum Firefox for Android version: *54
         */
        connect: chrome.tabs.connect,
        /**
         * Minimum Chrome version: *5
         * Minimum Firefox version: *45
         * Minimum Firefox for Android version: *54
         */
        create: chrome.tabs.create,
        /**
         * Minimum Chrome version: *20
         * Minimum Firefox version: *45
         * Minimum Firefox for Android version: *54
         */
        sendMessage: chrome.tabs.sendMessage,
    },
    /**
     * @implNote Unavailable on Firefox for Android. Instead, see: {@link compat.tabs}
     */
    windows: _windows as typeof _windows | undefined,
};

export namespace Compat {
    export namespace Runtime {
        export interface Port extends browser.runtime.Port {}

        export interface MessageSender extends browser.runtime.MessageSender {}
    }

    export namespace Tabs {
        export interface Tab extends browser.tabs.Tab {}
    }
}

export default compat;
