import { getMessage } from '../shared';
import registerPopup from './popup';

class Background {
    /**
     * Registers all the background worker dependencies
     */
    public static register(): void {
        registerPopup();

        console.log(getMessage('bg_registered', []));
    }
}

// Running background entry point
Background.register();
