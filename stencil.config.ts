import { Config } from '@stencil/core';
import { sass } from '@stencil/sass';

export const config: Config = {
    namespace: 'scroll-safe-slider',
    plugins: [sass()],
    devServer: {
        reloadStrategy: 'pageReload',
        address: '0.0.0.0',
        port: 3333,
    },
    sourceMap: false,
    outputTargets: [
        {
            type: 'dist-custom-elements',
            dir: 'dist',
            customElementsExportBehavior: 'auto-define-custom-elements',
            generateTypeDeclarations: true,
            externalRuntime: false,
        },
        {
            type: 'docs-readme',
        },
        {
            type: 'www',
            serviceWorker: null,
        },
    ],
    testing: {
        browserHeadless: 'new',
        // GitHub's Ubuntu runners don't allow Chrome's sandbox
        browserArgs: ['--no-sandbox', '--disable-setuid-sandbox'],
        // test:coverage writes coverage/, with the badges the Pages site shows in coverage/badges/
        collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.d.ts', '!src/**/test/**'],
        coverageDirectory: 'coverage',
        coverageReporters: ['text', 'html', 'json-summary', 'jest-badges'],
    },
};
