/**
 * Common cross-browser extension compatibility utilities.
 * 
 * Utilities are wrapped in a function to prevent access errors
 * in mismatched contexts.
 */

import { BROWSER } from '..';

export function action() {
    const _action = BROWSER === 'chrome'
        ? chrome.action
        : browser.browserAction;

    return {
        /**
         * Minimum Chrome version: 88
         * Minimum Firefox version: *45
         * Minimum Firefox for Android version: *55
         */
        onClicked: _action.onClicked,
    };
};

export function extension() {
    return {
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
    };
}

export function i18n() {
    return {
        /**
         * Minimum Chrome version: 17
         * Minimum Firefox version: *45
         * Minimum Firefox for Android version: 48
         */
        getMessage: chrome.i18n.getMessage,
    };
}

export function runtime() {
    return {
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
    };
}

export function scripting() {
    return {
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
    };
};

export function tabs() {
    return {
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
    };
};

/**
 * @implNote Check `isSupported` before usage, due to no support in Firefox for Android. Instead, see: {@link tabs}
 */
export function windows() {
    return {
        isSupported: chrome.windows !== undefined,
        /**
         * Minimum Chrome version: *5
         * Minimum Firefox version: *52
         */
        create: chrome.windows.create,
    }
};
