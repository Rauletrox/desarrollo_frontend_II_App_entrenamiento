import '@testing-library/jest-dom'
import { setupServer } from 'msw/node'
import { handlers } from '../src/mocks/handlers.js'

export const server = setupServer(...handlers)

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  server.resetHandlers()
  localStorage.clear()
})
afterAll(() => server.close())
