import { E_ALREADY_LOCKED, Mutex, tryAcquire } from 'async-mutex';
import type { ConnectMsg } from '../popup/msgs';
import { getMessage } from '../shared';
import { background, type Compat } from '../shared/compat';

// Shared exports
export const TIMEOUT_MS = 5_000;

class Popup {
    private popupId: number | undefined;
    private tabId: number | undefined;
    /**
     * Used to ensure `tryConnecting` fires a message only once.
     * @implNote Once acquired, this mutex is never released: should never be treated as blocking.
     */
    private readonly readyMutex: Mutex;

    private constructor() {
        this.readyMutex = new Mutex();
    }

    /**
     * If the popup has been created and the content script injected,
     * tells the popup how to listen to the content script.
     */
    private tryConnecting(): void {
        if (this.popupId != null && this.tabId != null) {
            try {
                // If acquired, never release to run this function only once
                tryAcquire(this.readyMutex);
            }
            catch (e) {
                if (e === E_ALREADY_LOCKED) {
                    // Connection already established
                    return;
                }
            }

            // Tell popup to connect to tab
            console.log(getMessage('bg_connecting', []));

            const msg: ConnectMsg = {
                type: 'connection',
                tabId: this.tabId
            };

            void background.tabs.sendMessage(this.popupId, msg);
        }
    }

    /**
     * Allows the inspected tab to connect,
     * allowing document changes to be communicated
     * @param popup The popup to save `tabId` to
     * @param tabId The tab ID of the injected tab
     */
    private static initializeTabBroker(self: Popup, tabId: number): void {
        // Waiting for document listener to initialize
        function tabBroker(
            _msg: Readonly<any>,
            sender: Readonly<Compat.Runtime.MessageSender>
        ): void {
            if (sender.id === background.runtime.id && sender.tab?.id === tabId) {
                background.runtime.onMessage.removeListener(tabBroker);
                clearTimeout(TIMEOUT);

                console.log(
                    getMessage('bg_script_initialized', [tabId.toString()])
                );

                self.tabId = tabId;

                self.tryConnecting();
            }
        }

        // Ensuring garbage collection after fixed timeout
        const TIMEOUT = setTimeout(() => {
            background.runtime.onMessage.removeListener(tabBroker);

            console.error(
                getMessage(
                    'bg_script_timeout',
                    [tabId.toString(), TIMEOUT_MS.toString()]
                )
            );
        }, TIMEOUT_MS);

        background.runtime.onMessage.addListener(tabBroker);

        // Injecting document listener into tab
        void background.scripting.executeScript({
            target: {
                tabId,
                // allFrames: true
            },
            injectImmediately: true,
            files: ['content/index.js'],
            world: background.scripting.ExecutionWorld.ISOLATED
        });
    }

    /**
     * Allows the popup to connect,
     * allowing document changes to be communicated
     * @param popup The popup to save `popupId` to
     * @param popupId The tab ID of the popup
     */
    private static onWindowCreated(self: Popup, popupId: number): void {
        function windowBroker(
            _msg: Readonly<any>,
            sender: Readonly<Compat.Runtime.MessageSender>
        ): void {
            if (
                sender.id === background.runtime.id &&
                sender.tab?.id === popupId
            ) {
                background.runtime.onMessage.removeListener(windowBroker);
                clearTimeout(TIMEOUT);

                console.log(
                    getMessage('bg_popup_initialized', [popupId.toString()])
                );

                self.popupId = popupId;

                self.tryConnecting();
            }
        }

        // Waiting for popup to initialize
        background.runtime.onMessage.addListener(windowBroker);

        // Ensuring garbage collection after fixed timeout
        const TIMEOUT = setTimeout(() => {
            background.runtime.onMessage.removeListener(windowBroker);

            console.error(
                getMessage(
                    'bg_popup_timeout',
                    [popupId.toString(), TIMEOUT_MS.toString()]
                )
            );
        }, TIMEOUT_MS);
    }

    /**
     * Allows the inspector popup to connect,
     * allowing document changes to be
     * communicated to the content script
     */
    private initializePopupBroker(): void {
        // Opening popup
        if (background.windows.isSupported) {
            // Chrome and Firefox
            background.windows.create(
                {
                    url: background.runtime.getURL('popup.html'),
                    type: 'popup'
                },
                (popup) => {
                    if (popup?.tabs?.[0]?.id !== undefined) {
                        Popup.onWindowCreated(this, popup.tabs[0].id);
                    }
                }
            );
        }
        else {
            // Firefox for Android
            background.tabs.create(
                {
                    url: background.runtime.getURL('popup.html')
                },
                (tab) => {
                    if (tab.id !== undefined) {
                        Popup.onWindowCreated(this, tab.id);
                    }
                }
            );
        }
    }

    /**
     * Initializes the popup to inspect the given tab's document source
     * @param tab The tab to inspect
     */
    private static async tryCreatingPopup(tab: Compat.Tabs.Tab): Promise<void> {
        if (
            tab.id != null &&
            tab.url != null &&
            (await background.custom.testInjectionUri(tab.url))
        ) {
            const popup = new Popup();

            popup.initializePopupBroker();
            Popup.initializeTabBroker(popup, tab.id);
        }
    }

    /**
     * Creates a document source inspector popup
     * in a new tab when the extension icon is clicked
     */
    public static registerPopup(): void {
        background.action.onClicked.addListener(Popup.tryCreatingPopup);
    }
}

export default Popup.registerPopup;
