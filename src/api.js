const detailQuery = `
  query DetalleEntrenamiento($id: ID!) {
    workout(id: $id) {
      id
      calories
      exercises { name repetitions }
    }
  }
`

export async function listWorkouts(signal) {
  const response = await fetch(new URL('/api/entrenamientos', location.origin), { signal })
  if (!response.ok) throw new Error('No se pudo cargar el catálogo.')
  return response.json()
}

export async function getWorkoutDetails(id, signal) {
  const response = await fetch(new URL('/graphql', location.origin), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: detailQuery, variables: { id } }),
    signal,
  })
  if (!response.ok) throw new Error('No se pudo cargar el detalle.')

  const { data, errors } = await response.json()
  if (errors?.length || !data?.workout) throw new Error('No se pudo cargar el detalle.')
  return data.workout
}
