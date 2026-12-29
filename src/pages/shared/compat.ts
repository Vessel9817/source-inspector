/**
 * Cross-browser compatibility utilities
 */

import { BROWSER } from '.';

export const action = BROWSER === 'chrome'
    ? chrome.action
    : browser.browserAction;
