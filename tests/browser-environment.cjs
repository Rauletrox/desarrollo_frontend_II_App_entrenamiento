const { TestEnvironment } = require('jest-environment-jsdom')

// MSW intercepta Fetch. JSDOM necesita las implementaciones web de Node.
const nodeWebApis = [
  'fetch', 'Headers', 'Request', 'Response', 'TextEncoder', 'TextDecoder',
  'ReadableStream', 'WritableStream', 'TransformStream', 'BroadcastChannel',
  'structuredClone',
]

module.exports = class BrowserEnvironment extends TestEnvironment {
  constructor(config, context) {
    super(config, context)

    for (const name of nodeWebApis) {
      this.global[name] = globalThis[name]
    }
  }
}
