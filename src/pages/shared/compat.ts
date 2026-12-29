/**
 * Cross-browser compatibility utilities
 */

import { BROWSER } from '.';

export const action = BROWSER === 'chrome'
    ? chrome.action
    : browser.browserAction;

export const runtime = {
    id: chrome.runtime.id,
    getURL: chrome.runtime.getURL,
    onConnect: chrome.runtime.onConnect,
    onMessage: chrome.runtime.onMessage,
    sendMessage: chrome.runtime.sendMessage,
};

export const i18n = {
    getMessage: chrome.i18n.getMessage,
};

export const tabs = {
    create: chrome.tabs.create,
    sendMessage: chrome.tabs.sendMessage,
};

export const scripting = {
    executeScript: chrome.scripting.executeScript,
    ExecutionWorld: chrome.scripting.ExecutionWorld,
};

export const extension = {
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

export namespace Runtime {
    export interface Port extends browser.runtime.Port {}

    export interface MessageSender extends browser.runtime.MessageSender {}
}

export namespace Tabs {
    export interface Tab extends browser.tabs.Tab {}
}
