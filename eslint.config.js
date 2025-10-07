import tseslint from 'typescript-eslint';
import pluginReact from 'eslint-plugin-react';
import pluginWorkspaces from 'eslint-plugin-workspaces';
import pluginTs from '@typescript-eslint/eslint-plugin';

export default [
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
        parser: tseslint.parser,
        parserOptions: {
            project: './tsconfig.eslint.json',
            ecmaVersion: 'latest',
            sourceType: 'module'
        }
    },
    plugins: {
        react: pluginReact,
        workspaces: pluginWorkspaces,
        '@typescript-eslint': pluginTs,
    },
    rules: {
        'semi': ['error', 'always'],
        'quotes': ['error', 'single'],
        'indent': ['error', 4],
        'comma-dangle': ['error', 'never'],
        'brace-style': ['error', '1tbs', { allowSingleLine: true }],
        'object-curly-spacing': ['error', 'always'],
        'array-bracket-spacing': ['error', 'never'],
        'function-paren-newline': ['error', 'consistent'],
        'eqeqeq': ['error', 'always'],
        'no-shadow': 'error',
        'prefer-const': 'warn',
        'no-var': 'error',

        'workspaces/no-relative-imports': 'error',
        'workspaces/require-dependency': 'warn',

        '@typescript-eslint/strict-boolean-expressions': ['warn', {
            allowString: false,
            allowNumber: false,
            allowNullableObject: true,
            allowNullableBoolean: true,
            allowNullableString: true,
            allowNullableNumber: true,
        }],
        '@typescript-eslint/no-explicit-any': 'warn',
        '@typescript-eslint/explicit-function-return-type': ['warn', {
            allowExpressions: true,
            allowTypedFunctionExpressions: true
        }],
        '@typescript-eslint/consistent-type-imports': ['error', {
            prefer: 'type-imports',
            disallowTypeAnnotations: false
        }],

        'no-trailing-spaces': 'error',
        'no-multi-spaces': 'error',
        'space-in-parens': ['error', 'never'],
        'space-before-blocks': ['error', 'always'],
        'space-before-function-paren': ['error', 'always'],
        'keyword-spacing': ['error', { before: true, after: true }],
        'comma-spacing': ['error', { before: false, after: true }],

        'no-multiple-empty-lines': ['error', {
            max: 1,
            maxEOF: 0,
            maxBOF: 0
        }],
    }
  },

  {
    ignores: ['node_modules/', 'dist/', 'public/']
  }
];
