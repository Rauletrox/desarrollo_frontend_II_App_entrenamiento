import { useEffect, useState } from 'react'
import { getWorkoutDetails, listWorkouts } from './api.js'
import { readPlan, savePlan } from './plan.js'

function useRequest(request, id) {
  const [result, setResult] = useState({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const pending = id === undefined
      ? request(controller.signal)
      : request(id, controller.signal)

    pending.then(
      (data) => {
        if (!controller.signal.aborted) setResult({ status: 'ready', data })
      },
      () => {
        if (!controller.signal.aborted) setResult({ status: 'error' })
      },
    )
    return () => controller.abort()
  }, [request, id, attempt])

  function retry() {
    setResult({ status: 'loading' })
    setAttempt((number) => number + 1)
  }

  return { ...result, retry }
}

function RequestError({ children, retry }) {
  return (
    <div className="notice">
      <p role="alert">{children}</p>
      <button className="button" onClick={retry}>Reintentar</button>
    </div>
  )
}

function WorkoutDetails({ id }) {
  const detail = useRequest(getWorkoutDetails, id)

  if (detail.status === 'loading') return <p role="status">Cargando ejercicios…</p>
  if (detail.status === 'error') {
    return <RequestError retry={detail.retry}>No se pudo cargar el detalle.</RequestError>
  }

  return (
    <>
      <h4>Ejercicios</h4>
      <ul className="exercises">
        {detail.data.exercises.map(({ name, repetitions }) => (
          <li key={name}><span>{name}</span><strong>{repetitions}</strong></li>
        ))}
      </ul>
      <p className="calories"><strong>{detail.data.calories} kcal</strong> estimadas</p>
    </>
  )
}

const categoryMarks = { Cardio: '↗', Fuerza: '✦', Movilidad: '≈' }

function WorkoutCard({ workout, status, inPlan, expanded, toggleDetail, updatePlan }) {
  const { id, title, duration, category, description } = workout
  const detailId = `detalle-${id}`

  return (
    <article className="card" aria-labelledby={`titulo-${id}`}>
      <div className="card-meta">
        <span className={`category ${category.toLowerCase()}`}>
          <span aria-hidden="true">{categoryMarks[category]}</span> {category}
        </span>
        <span>{duration} min</span>
      </div>
      <h3 id={`titulo-${id}`}>{title}</h3>
      <p className="description">{description}</p>
      {inPlan && <p className="workout-status">{status === 'completed' ? 'Completado' : 'Pendiente'}</p>}
      <div className="card-actions">
        <button className="button detail-button" aria-expanded={expanded} aria-controls={detailId}
          onClick={toggleDetail}>
          {expanded ? 'Ocultar detalles' : 'Ver detalles'}
        </button>
        {inPlan ? (
          <>
            <button className="button primary"
              onClick={() => updatePlan(id, status === 'completed' ? 'pending' : 'completed')}>
              {status === 'completed' ? 'Marcar pendiente' : 'Completar'}
            </button>
            <button className="button remove" onClick={() => updatePlan(id, null)}>Quitar del plan</button>
          </>
        ) : (
          <button className="button primary" disabled={Boolean(status)} onClick={() => updatePlan(id, 'pending')}>
            {status ? 'En mi plan' : '+ Agregar al plan'}
          </button>
        )}
      </div>
      <div id={detailId} hidden={!expanded} className="details">
        {expanded && <WorkoutDetails id={id} />}
      </div>
    </article>
  )
}

export default function App() {
  const catalog = useRequest(listWorkouts)
  const [plan, setPlan] = useState(readPlan)
  const [inPlan, setInPlan] = useState(false)
  const [category, setCategory] = useState('Todas')
  const [expandedId, setExpandedId] = useState(null)
  const [storageError, setStorageError] = useState(false)

  const workouts = catalog.data ?? []
  const planned = workouts.filter(({ id }) => Object.hasOwn(plan, id))
  const completed = planned.filter(({ id }) => plan[id] === 'completed')
  const minutes = completed.reduce((sum, { duration }) => sum + duration, 0)
  const categories = ['Todas', ...new Set(workouts.map((workout) => workout.category))]
  const visible = inPlan ? planned : workouts.filter((workout) => (
    category === 'Todas' || workout.category === category
  ))

  function updatePlan(id, status) {
    const nextPlan = { ...plan }

    if (status === null) {
      delete nextPlan[id]
      if (expandedId === id) setExpandedId(null)
    } else {
      nextPlan[id] = status
    }

    setPlan(nextPlan)
    try {
      savePlan(nextPlan)
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }

  function changeView(showPlan) {
    if (showPlan === inPlan) return
    setInPlan(showPlan)
    setExpandedId(null)
  }

  return (
    <>
      <header className="header">
        <div className="shell header-content">
          <div className="brand"><span className="brand-mark" aria-hidden="true">↗</span> Ritmo</div>
          <nav aria-label="Navegación principal">
            <button aria-pressed={!inPlan} onClick={() => changeView(false)}>Catálogo</button>
            <button aria-pressed={inPlan} onClick={() => changeView(true)}>Mi plan</button>
          </nav>
        </div>
      </header>
      <main className="shell">
        <section className="hero" aria-labelledby="page-title">
          <div className="hero-copy">
            <h1 id="page-title">Tu plan de<br />entrenamiento<span>.</span></h1>
            <p>Elige tus rutinas, organiza tu plan y registra cada entrenamiento completado.</p>
          </div>
          <dl className="stats" aria-label="Progreso del plan" aria-live="polite">
            <div><dt>En tu plan</dt><dd>{planned.length}</dd></div>
            <div><dt>Completados</dt><dd>{completed.length}</dd></div>
            <div><dt>Minutos registrados</dt><dd>{minutes}</dd></div>
          </dl>
        </section>
        <section className="workouts" aria-labelledby="workout-heading">
          <div className="section-heading">
            <h2 id="workout-heading">{inPlan ? 'Mi plan' : 'Entrenamientos'}</h2>
            {catalog.status === 'ready' && !inPlan && (
              <div className="filters" role="group" aria-label="Filtrar por categoría">
                {categories.map((option) => (
                  <button key={option} aria-pressed={category === option} onClick={() => {
                    setCategory(option)
                    setExpandedId(null)
                  }}>{option}</button>
                ))}
              </div>
            )}
          </div>
          {storageError && <p className="notice" role="alert">El navegador no pudo guardar los cambios. Se conservarán mientras esta página siga abierta.</p>}
          {catalog.status === 'loading' && <p role="status">Cargando entrenamientos…</p>}
          {catalog.status === 'error' && (
            <RequestError retry={catalog.retry}>No se pudo cargar el catálogo.</RequestError>
          )}
          {catalog.status === 'ready' && visible.length === 0 && (
            <div className="notice">
              <p>{inPlan ? 'Todavía no agregas entrenamientos a tu plan.' : 'No hay entrenamientos disponibles.'}</p>
              {inPlan && <button className="button primary" onClick={() => changeView(false)}>Explorar entrenamientos</button>}
            </div>
          )}
          <div className="grid">
            {visible.map((workout) => (
              <WorkoutCard key={workout.id} workout={workout} status={plan[workout.id]} inPlan={inPlan}
                expanded={expandedId === workout.id} updatePlan={updatePlan}
                toggleDetail={() => setExpandedId(expandedId === workout.id ? null : workout.id)} />
            ))}
          </div>
        </section>
      </main>
    </>
  )
}
