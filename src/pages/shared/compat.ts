/**
 * Cross-browser compatibility utilities
 */

import { BROWSER } from '.';

const action = {
    onClicked: BROWSER === 'chrome'
        ? chrome.action.onClicked
        : browser.browserAction.onClicked,
};

const runtime = {
    id: chrome.runtime.id,
    getURL: chrome.runtime.getURL,
    onConnect: chrome.runtime.onConnect,
    onMessage: chrome.runtime.onMessage,
    sendMessage: chrome.runtime.sendMessage,
};

const i18n = {
    getMessage: chrome.i18n.getMessage,
};

const tabs = {
    create: chrome.tabs.create,
    sendMessage: chrome.tabs.sendMessage,
};

const scripting = {
    executeScript: chrome.scripting.executeScript,
    ExecutionWorld: chrome.scripting.ExecutionWorld,
};

const extension = {
    inIncognitoContext: chrome.extension.inIncognitoContext,
    isAllowedIncognitoAccess: browser.extension.isAllowedIncognitoAccess,
    isAllowedFileSchemeAccess: browser.extension.isAllowedFileSchemeAccess,
};

const _windows = {
    create: chrome.windows.create
};

/**
 * Unavailable on Firefox for Android. Instead, see: {@link tabs}
 */
export const windows = _windows as typeof _windows | undefined;

const compat = {
    action,
    extension,
    i18n,
    runtime,
    scripting,
    tabs,
    windows,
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
