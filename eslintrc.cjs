const path = require('path');

module.exports = {
  parser: '@typescript-eslint/parser',

  parserOptions: {
    project: './tsconfig.json',
    tsconfigRootDir: __dirname,
    ecmaVersion: 'latest',
    sourceType: 'module',
  },

  ignorePatterns: [
    'dist/**',
    'coverage/**',
    'node_modules/**',
    '.eslintrc.cjs',
    'webpack.config',
    'scripts/**',
    '/src/scripts/',
    '/src/config/test.setup.ts',
    '/appDocs/**',
  ],

  plugins: ['@typescript-eslint', 'prettier', 'import', 'simple-import-sort', 'unused-imports'],

  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:@typescript-eslint/recommended-requiring-type-checking',
    'plugin:import/typescript',
    'plugin:prettier/recommended',
  ],

  rules: {
    'lines-between-class-members': ['error', 'always', { exceptAfterSingleLine: true }],

    'padding-line-between-statements': [
      'error',
      { blankLine: 'always', prev: 'directive', next: '*' },
      { blankLine: 'any', prev: 'directive', next: 'directive' },
    ],

    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/no-var-requires': 'warn',
    '@typescript-eslint/no-unused-vars': [
      'error',
      {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_',
      },
    ],
    '@typescript-eslint/no-unsafe-assignment': 'warn',
    '@typescript-eslint/no-unsafe-member-access': 'warn',
    '@typescript-eslint/no-unsafe-return': 'warn',
    '@typescript-eslint/no-unsafe-call': 'warn',
    '@typescript-eslint/no-floating-promises': 'error',
    '@typescript-eslint/require-await': 'error',
    '@typescript-eslint/restrict-template-expressions': 'error',
    '@typescript-eslint/no-misused-promises': 'error',
    '@typescript-eslint/explicit-function-return-type': 'warn',
    '@typescript-eslint/explicit-module-boundary-types': 'warn',
    '@typescript-eslint/unbound-method': 'warn',

    'simple-import-sort/imports': 'error',
    'simple-import-sort/exports': 'error',
    'unused-imports/no-unused-imports': 'error',
    'unused-imports/no-unused-vars': [
      'error',
      {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_',
      },
    ],
    'import/no-duplicates': 'error',
    'import/no-unresolved': 'error',

    'no-trailing-spaces': 'error',
    'no-console': 'error',
    'no-debugger': 'error',

    'prettier/prettier': 'error',
  },

  overrides: [
    {
      // Specs and the test kit (fixtures, mock factories) build loosely typed doubles on purpose.
      files: ['**/*.spec.ts', 'src/test/**/*.ts', 'src/config/test.setup.ts'],
      rules: {
        '@typescript-eslint/no-unsafe-assignment': 'warn',
        '@typescript-eslint/no-unsafe-member-access': 'warn',
        '@typescript-eslint/no-unsafe-call': 'warn',
        '@typescript-eslint/no-unsafe-return': 'warn',
        '@typescript-eslint/no-unsafe-argument': 'warn',
        '@typescript-eslint/no-explicit-any': 'warn',
        '@typescript-eslint/require-await': 'warn',
        '@typescript-eslint/unbound-method': 'warn',
      },
    },
    {
      // Test setup restores and reports on the console itself.
      files: ['src/test/helpers/**/*.ts', 'src/config/test.setup.ts'],
      rules: { 'no-console': 'off' },
    },
  ],

  settings: {
    'import/resolver': {
      typescript: {
        project: './tsconfig.json',
      },
    },
  },

  env: {
    node: true,
    jest: true,
    es2021: true,
  },
};
