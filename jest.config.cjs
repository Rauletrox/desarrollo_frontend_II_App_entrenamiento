module.exports = {
  testEnvironment: '<rootDir>/tests/browser-environment.cjs',
  testEnvironmentOptions: {
    url: 'http://localhost/',
    customExportConditions: ['node', 'node-addons'],
  },
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  testMatch: ['<rootDir>/tests/**/*.test.jsx'],
  transform: { '^.+\\.[cm]?[jt]sx?$': 'babel-jest' },
  extensionsToTreatAsEsm: ['.jsx'],
  collectCoverageFrom: ['src/**/*.{js,jsx}'],
  coverageThreshold: {
    global: { statements: 90, branches: 90, functions: 90, lines: 90 },
  },
}
