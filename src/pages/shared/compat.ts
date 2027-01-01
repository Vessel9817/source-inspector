/**
 * Cross-browser compatibility utilities
 */
import { BROWSER } from '.';

const _actionAPI = (typeof browser !== 'undefined' && browser.browserAction)
    || (typeof chrome !== 'undefined' && chrome.action)
    || undefined;

const _action = _actionAPI && {
    /**
     * Minimum Chrome version: 88
     * Minimum Firefox version: *45
     * Minimum Firefox for Android version: *55
     */
    onClicked: _actionAPI.onClicked,
};

const _scripting = (typeof chrome !== 'undefined' && chrome.scripting) ? {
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
} : undefined;

const _tabs = (typeof chrome !== 'undefined' && chrome.tabs) ? {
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
} : undefined;

const _windows = (typeof chrome !== 'undefined' && chrome.windows) ? {
    /**
     * Minimum Chrome version: *5
     * Minimum Firefox version: *52
     */
    create: chrome.windows.create
} : undefined;

const compat = {
    /**
     * @implNote `undefined` within content scripts
     */
    action: _action!,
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
            if (BROWSER === 'chrome') {
                return chrome.runtime.sendMessage(extensionId, message, options);
            }

            // Currently, Firefox can only have one async sender/receiver
            return new Promise((resolve) => {
                chrome.runtime.sendMessage(extensionId, message, options, resolve);
            });
        },
    },
    /**
     * @implNote `undefined` within content scripts
     */
    scripting: _scripting!,
    /**
     * @implNote `undefined` within content scripts
     */
    tabs: _tabs!,
    /**
     * @implNote `undefined` within content scripts
     * @implNote `undefined` within Firefox for Android. Instead, see: {@link compat.tabs}
     */
    windows: _windows,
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
