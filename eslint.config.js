import js from '@eslint/js'
import globals from 'globals'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'

export default [
  { ignores: ['dist/**', 'coverage/**', 'public/mockServiceWorker.js'] },
  js.configs.recommended,
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
    },
  },
  {
    files: ['**/*.jsx'],
    plugins: { react },
    rules: { 'react/jsx-uses-vars': 'error' },
  },
  { files: ['*.config.*', 'tests/**/*.cjs'], languageOptions: { globals: globals.node } },
  { files: ['tests/**/*.{js,jsx}'], languageOptions: {
    globals: { ...globals.browser, ...globals.jest },
    parserOptions: { ecmaFeatures: { jsx: true } },
  } },
  { files: ['cypress/**/*.js'], languageOptions: { globals: { ...globals.mocha, cy: 'readonly' } } },
]
