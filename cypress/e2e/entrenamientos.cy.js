const cardio = 'Cardio por intervalos'
const workout = (title = cardio) => cy.contains('article', title)

describe('Seguimiento de entrenamientos', () => {
  beforeEach(() => cy.visit('/'))

  it('consulta el catálogo y filtra por categoría', () => {
    cy.get('article').should('have.length', 6)
    workout().should('contain.text', '25 min')
    cy.contains('button', 'Fuerza').click()
    cy.get('article').should('have.length', 2)
    cy.contains('article', cardio).should('not.exist')
    cy.contains('button', 'Todas').click()
    cy.get('article').should('have.length', 6)
  })

  it('consulta y oculta los ejercicios, repeticiones y calorías de una rutina', () => {
    workout().contains('button', 'Ver detalles').click()
    workout().should('contain.text', 'Saltos de tijera')
      .and('contain.text', '3 × 30 segundos')
      .and('contain.text', '220 kcal')
    workout().contains('button', 'Ocultar detalles').click()
    cy.contains('Saltos de tijera').should('not.exist')
  })

  it('organiza un plan y conserva la rutina después de recargar', () => {
    workout().contains('button', 'Agregar al plan').click()
    workout().contains('button', 'En mi plan').should('be.disabled')
    cy.reload()
    cy.contains('button', 'Mi plan').click()
    workout().should('contain.text', 'Pendiente')
    workout().contains('button', 'Quitar del plan').click()
    cy.contains('Todavía no agregas entrenamientos a tu plan.').should('be.visible')
    cy.contains('button', 'Explorar entrenamientos').click()
    workout().contains('button', 'Agregar al plan').should('be.enabled')
  })

  it('registra un entrenamiento completado y permite volver a pendiente', () => {
    workout().contains('button', 'Agregar al plan').click()
    cy.contains('button', 'Mi plan').click()
    workout().contains('button', 'Completar').click()
    workout().should('contain.text', 'Completado')
    cy.contains('dt', 'Minutos registrados').next().should('have.text', '25')
    cy.reload()
    cy.contains('button', 'Mi plan').click()
    workout().should('contain.text', 'Completado')
    workout().contains('button', 'Marcar pendiente').click()
    workout().should('contain.text', 'Pendiente')
    cy.contains('dt', 'Minutos registrados').next().should('have.text', '0')
  })
})
