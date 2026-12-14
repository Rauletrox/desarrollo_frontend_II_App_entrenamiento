export const workouts = [
  {
    id: 'cardio-intervalos', title: 'Cardio por intervalos', duration: 25, category: 'Cardio',
    description: 'Alterna esfuerzos breves con pausas activas.',
    calories: 220,
    exercises: [
      { name: 'Saltos de tijera', repetitions: '3 × 30 segundos' },
      { name: 'Rodillas arriba', repetitions: '3 × 30 segundos' },
      { name: 'Marcha suave', repetitions: '3 × 60 segundos' },
    ],
  },
  {
    id: 'fuerza-total', title: 'Fuerza de cuerpo completo', duration: 40, category: 'Fuerza',
    description: 'Trabaja piernas, torso y brazos en una sesión.',
    calories: 260,
    exercises: [
      { name: 'Sentadillas', repetitions: '3 × 12' },
      { name: 'Flexiones', repetitions: '3 × 8' },
      { name: 'Remo con mancuernas', repetitions: '3 × 12' },
    ],
  },
  {
    id: 'movilidad', title: 'Movilidad y recuperación', duration: 20, category: 'Movilidad',
    description: 'Recorre el rango de movimiento a un ritmo suave.',
    calories: 75,
    exercises: [
      { name: 'Rotaciones torácicas', repetitions: '2 × 8 por lado' },
      { name: 'Gato-vaca', repetitions: '2 × 10' },
      { name: 'Movilidad de cadera', repetitions: '2 × 8 por lado' },
    ],
  },
  {
    id: 'cardio-bajo-impacto', title: 'Cardio de bajo impacto', duration: 30, category: 'Cardio',
    description: 'Mantén un ritmo constante con movimientos sin saltos.',
    calories: 160,
    exercises: [
      { name: 'Caminata rápida', repetitions: '2 × 8 minutos' },
      { name: 'Paso lateral', repetitions: '3 × 60 segundos' },
      { name: 'Marcha en el sitio', repetitions: '3 × 60 segundos' },
    ],
  },
  {
    id: 'fuerza-core', title: 'Estabilidad del core', duration: 25, category: 'Fuerza',
    description: 'Entrena el control del abdomen y la estabilidad.',
    calories: 130,
    exercises: [
      { name: 'Plancha frontal', repetitions: '3 × 25 segundos' },
      { name: 'Puente de glúteos', repetitions: '3 × 12' },
      { name: 'Extensión cruzada', repetitions: '3 × 8 por lado' },
    ],
  },
  {
    id: 'movilidad-espalda', title: 'Pausa para la espalda', duration: 15, category: 'Movilidad',
    description: 'Libera tensión con movimientos lentos de hombros y espalda.',
    calories: 50,
    exercises: [
      { name: 'Círculos de hombros', repetitions: '2 × 10' },
      { name: 'Rotación de tronco', repetitions: '2 × 8 por lado' },
      { name: 'Postura del niño', repetitions: '2 × 30 segundos' },
    ],
  },
]
