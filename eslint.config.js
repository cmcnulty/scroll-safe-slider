// @ts-check
import eslint from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';

export default tseslint.config(
    { ignores: ['dist/', 'coverage/', 'site/', 'www/', 'loader/', '.stencil/', 'src/components.d.ts'] },
    eslint.configs.recommended,
    ...tseslint.configs.recommended,
    {
        languageOptions: {
            globals: { ...globals.browser, ...globals.node },
            // Stencil's JSX compiles to h(), so its import counts as used
            parserOptions: { jsxPragma: 'h' },
        },
    },
    eslintPluginPrettierRecommended,
);
