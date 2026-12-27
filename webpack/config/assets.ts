import CopyWebpackPlugin from 'copy-webpack-plugin';
import assert from 'node:assert/strict';
import path from 'node:path';
import type webpack from 'webpack';
import { ICON_PATH_MAPPINGS, MANIFEST } from '../assets/manifest';
import { IS_DEV_MODE, OUTPUT_ABS_DIR, PROJECT_ROOT } from '../env';
import { GenerateFilePlugin } from '../plugins';

export const resolveExts = [
    '.jpg',
    '.jpeg',
    '.png',
    '.gif',
    '.eot',
    '.otf',
    '.svg',
    '.ttf',
    '.woff',
    '.woff2'
];

export const moduleRules: NonNullable<webpack.ModuleOptions['rules']> = [
    {
        test: new RegExp(
            String.raw`\.(?:${resolveExts.map((ext) => RegExp.escape(ext)).join('|')})$`
        ),
        type: 'asset/resource',
        exclude: /node_modules/
    }
];

const LOCALE_PATH_MAPPING: CopyWebpackPlugin.Pattern = {
    from: path.join(PROJECT_ROOT, '_locales'),
    to: path.join(OUTPUT_ABS_DIR, '_locales'),
    transform: (datum) => {
        const locale = JSON.parse(datum.toString());

        assert.ok(typeof locale === 'object');
        assert.ok(locale != null);

        delete locale?.$schema;

        return JSON.stringify(locale, null, IS_DEV_MODE ? 2 : undefined);
    }
};
const PRIVACY_POLICY_PATH_MAPPING = {
    from: path.join(PROJECT_ROOT, 'PRIVACY.md'),
    to: path.join(OUTPUT_ABS_DIR, 'PRIVACY.md')
};

export const plugins = [
    new CopyWebpackPlugin({
        patterns: [
            ...ICON_PATH_MAPPINGS,
            LOCALE_PATH_MAPPING,
            PRIVACY_POLICY_PATH_MAPPING
        ]
    }),

    // Generating manifest file
    GenerateFilePlugin.generateManifestPlugin({
        manifest: MANIFEST,
        indents: IS_DEV_MODE ? 2 : undefined
    }),
];
