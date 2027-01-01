/**
 * Cross-browser extension compatibility utilities
 */

export * as background from './background';
export * as content from './content';
export * as popup from './popup';

export namespace Compat {
    export namespace Runtime {
        export interface Port extends browser.runtime.Port {}

        export interface MessageSender extends browser.runtime.MessageSender {}
    }

    export namespace Tabs {
        export interface Tab extends browser.tabs.Tab {}
    }
}
