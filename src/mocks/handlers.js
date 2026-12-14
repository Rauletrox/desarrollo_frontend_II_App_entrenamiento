import { HttpResponse } from 'msw'
import { graphql } from 'msw/graphql'
import { http } from 'msw/http'
import { workouts } from './workouts.js'

const trainingApi = graphql.link('*/graphql')

export const handlers = [
  http.get('*/api/entrenamientos', () => HttpResponse.json(
    workouts.map(({ id, title, duration, category, description }) => ({
      id, title, duration, category, description,
    })),
  )),
  trainingApi.query('DetalleEntrenamiento', ({ variables }) => {
    const workout = workouts.find(({ id }) => id === variables.id)

    if (!workout) {
      return HttpResponse.json({ errors: [{ message: 'Entrenamiento no encontrado' }] })
    }

    const { id, calories, exercises } = workout
    return HttpResponse.json({ data: { workout: { id, calories, exercises } } })
  }),
]
