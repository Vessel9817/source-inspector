/**
 * Cross-browser compatibility utilities for extension content scripts
 */

import { extension as _extension } from './background';

export { i18n, runtime } from './background';
export const extension = {
    inIncognitoContext: _extension.inIncognitoContext
};
