import { jest } from '@jest/globals'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { graphql } from 'msw/graphql'
import { http } from 'msw/http'
import App from '../src/App.jsx'
import { getWorkoutDetails } from '../src/api.js'
import { server } from './setup.js'

const cardioTitle = 'Cardio por intervalos'

function card(name = cardioTitle) {
  return within(screen.getByRole('article', { name }))
}

async function openCatalog() {
  const user = userEvent.setup()
  const view = render(<App />)
  await screen.findByRole('heading', { name: cardioTitle })
  return { user, ...view }
}

describe('Catálogo y detalle', () => {
  test('carga el catálogo REST y filtra por categoría', async () => {
    const { user } = await openCatalog()
    expect(screen.getAllByRole('article')).toHaveLength(6)
    expect(card().getByText('25 min')).toBeVisible()

    await user.click(within(screen.getByRole('group')).getByRole('button', { name: 'Fuerza' }))
    expect(screen.getAllByRole('article')).toHaveLength(2)
    expect(screen.queryByRole('heading', { name: cardioTitle })).not.toBeInTheDocument()
  })

  test('abre, cambia y cierra detalles obtenidos por GraphQL', async () => {
    const { user } = await openCatalog()
    await user.click(card().getByRole('button', { name: 'Ver detalles' }))
    expect(await card().findByText('Saltos de tijera')).toBeVisible()
    expect(card().getAllByText('3 × 30 segundos')).toHaveLength(2)
    expect(card().getByText('220 kcal')).toBeVisible()

    const strength = card('Fuerza de cuerpo completo')
    await user.click(strength.getByRole('button', { name: 'Ver detalles' }))
    expect(await strength.findByText('Sentadillas')).toBeVisible()
    expect(screen.queryByText('Saltos de tijera')).not.toBeInTheDocument()
    await user.click(strength.getByRole('button', { name: 'Ocultar detalles' }))
    expect(screen.queryByText('Sentadillas')).not.toBeInTheDocument()
  })

  test('permite recuperar el catálogo cuando REST falla', async () => {
    server.use(http.get('*/api/entrenamientos', () => (
      HttpResponse.json(null, { status: 503 })
    ), { once: true }))
    const user = userEvent.setup()
    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar el catálogo.')
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('heading', { name: cardioTitle })).toBeVisible()
  })

  test('avisa cuando REST devuelve un catálogo vacío', async () => {
    server.use(http.get('*/api/entrenamientos', () => HttpResponse.json([])))
    render(<App />)
    expect(await screen.findByText('No hay entrenamientos disponibles.')).toBeVisible()
  })

  test.each([
    HttpResponse.json({ errors: [{ message: 'Error de prueba' }] }),
    HttpResponse.json({ data: null }),
    HttpResponse.json(null, { status: 503 }),
  ])('permite reintentar una respuesta fallida de GraphQL', async (response) => {
    server.use(graphql.link('*/graphql').query('DetalleEntrenamiento', () => response, { once: true }))
    const { user } = await openCatalog()

    await user.click(card().getByRole('button', { name: 'Ver detalles' }))
    expect(await card().findByRole('alert')).toHaveTextContent('No se pudo cargar el detalle.')
    await user.click(card().getByRole('button', { name: 'Reintentar' }))
    expect(await card().findByText('Saltos de tijera')).toBeVisible()
  })

  test('rechaza un identificador inexistente en GraphQL', async () => {
    await expect(getWorkoutDetails('inexistente')).rejects.toThrow('No se pudo cargar el detalle.')
  })
})

describe('Plan de entrenamiento', () => {
  test('agrega una rutina, registra el progreso y lo recupera al volver a abrir la aplicación', async () => {
    const { user, unmount } = await openCatalog()
    await user.click(card().getByRole('button', { name: '+ Agregar al plan' }))
    expect(card().getByRole('button', { name: 'En mi plan' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Mi plan' }))
    expect(card().getByText('Pendiente')).toBeVisible()
    await user.click(card().getByRole('button', { name: 'Completar' }))
    expect(card().getByText('Completado')).toBeVisible()
    expect(screen.getByText('Minutos registrados').nextElementSibling).toHaveTextContent(/^25$/)

    unmount()
    await openCatalog()
    await user.click(screen.getByRole('button', { name: 'Mi plan' }))
    expect(card().getByText('Completado')).toBeVisible()

    await user.click(card().getByRole('button', { name: 'Marcar pendiente' }))
    expect(card().getByText('Pendiente')).toBeVisible()
    expect(screen.getByText('Minutos registrados').nextElementSibling).toHaveTextContent(/^0$/)
  })

  test('quita una rutina y permite regresar al catálogo desde el plan vacío', async () => {
    localStorage.setItem('ritmo-plan-v1', JSON.stringify({ 'cardio-intervalos': 'pending' }))
    const { user } = await openCatalog()

    await user.click(screen.getByRole('button', { name: 'Catálogo' }))
    await user.click(screen.getByRole('button', { name: 'Mi plan' }))
    await user.click(card().getByRole('button', { name: 'Ver detalles' }))
    expect(await card().findByText('Saltos de tijera')).toBeVisible()
    await user.click(card().getByRole('button', { name: 'Quitar del plan' }))
    expect(screen.getByText('Todavía no agregas entrenamientos a tu plan.')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Explorar entrenamientos' }))
    expect(card().getByRole('button', { name: '+ Agregar al plan' })).toBeEnabled()
    expect(localStorage.getItem('ritmo-plan-v1')).toBe('{}')
  })

  test.each(['{', '[]', '"texto"', '{"cardio-intervalos":"inválido"}'])(
    'recupera un plan vacío ante datos locales inválidos (%s)',
    async (stored) => {
      localStorage.setItem('ritmo-plan-v1', stored)
      const { user } = await openCatalog()
      await user.click(screen.getByRole('button', { name: 'Mi plan' }))
      expect(screen.getByText('Todavía no agregas entrenamientos a tu plan.')).toBeVisible()
    },
  )

  test('avisa si el navegador impide persistir los cambios', async () => {
    const { user } = await openCatalog()
    const setItem = jest.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new Error('Almacenamiento bloqueado')
    })
    try {
      await user.click(card().getByRole('button', { name: '+ Agregar al plan' }))
      expect(screen.getByRole('alert')).toHaveTextContent('no pudo guardar')
      await user.click(screen.getByRole('button', { name: 'Mi plan' }))
      expect(card().getByText('Pendiente')).toBeVisible()
      await user.click(card().getByRole('button', { name: 'Completar' }))
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    } finally {
      setItem.mockRestore()
    }
  })
})
