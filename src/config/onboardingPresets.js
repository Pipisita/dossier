const ROUTINES_BY_SPORT = {
  gym: {
    LUN: {
      focus: 'lower body // fuerza',
      exercises: [
        { id: 'ex-1', name: 'sentadilla libre / smith', sets: '4', reps: '8-10', weight: '40', done: false },
        { id: 'ex-2', name: 'prensa 45°', sets: '3', reps: '12', weight: '80', done: false },
        { id: 'ex-3', name: 'peso muerto rumano', sets: '4', reps: '10', weight: '35', done: false },
      ],
    },
    MAR: {
      focus: 'upper push // tren superior',
      exercises: [
        { id: 'ex-4', name: 'press plano con mancuernas', sets: '4', reps: '10', weight: '12', done: false },
        { id: 'ex-5', name: 'vuelos laterales', sets: '4', reps: '15', weight: '5', done: false },
        { id: 'ex-6', name: 'tríceps en polea', sets: '3', reps: '12', weight: '15', done: false },
      ],
    },
    MIE: {
      focus: 'core & movilidad',
      exercises: [
        { id: 'ex-7', name: 'plancha abdominal', sets: '3', reps: '45s', weight: 'BW', done: false },
        { id: 'ex-8', name: 'caminata inclinada', sets: '1', reps: '20m', weight: 'BW', done: false },
      ],
    },
    JUE: {
      focus: 'upper pull // espalda y bíceps',
      exercises: [
        { id: 'ex-9', name: 'jalón al pecho', sets: '4', reps: '10', weight: '30', done: false },
        { id: 'ex-10', name: 'remo sentado en polea', sets: '3', reps: '12', weight: '25', done: false },
      ],
    },
    VIE: {
      focus: 'glutes & full body',
      exercises: [
        { id: 'ex-11', name: 'hip thrust', sets: '4', reps: '10', weight: '50', done: false },
        { id: 'ex-12', name: 'zancadas con mancuernas', sets: '3', reps: '12', weight: '10', done: false },
      ],
    },
    SAB: { focus: 'active recovery', exercises: [] },
    DOM: { focus: 'rest day', exercises: [] },
  },

  pilates: {
    LUN: {
      focus: 'pilates reformer // core & postura',
      exercises: [
        { id: 'ex-p1', name: 'the hundred (respiración + abdomen)', sets: '3', reps: '100', weight: 'BW', done: false },
        { id: 'ex-p2', name: 'leg circles & control pélvico', sets: '3', reps: '12', weight: 'BW', done: false },
        { id: 'ex-p3', name: 'swan dive (extensión dorsal)', sets: '3', reps: '10', weight: 'BW', done: false },
      ],
    },
    MAR: {
      focus: 'sculpt & movilidad suave',
      exercises: [
        { id: 'ex-p4', name: 'caminata consciente', sets: '1', reps: '30m', weight: 'BW', done: false },
        { id: 'ex-p5', name: 'estiramiento de cadena posterior', sets: '2', reps: '5m', weight: 'BW', done: false },
      ],
    },
    MIE: {
      focus: 'pilates mat // glúteos y piernas',
      exercises: [
        { id: 'ex-p6', name: 'shoulder bridge articular', sets: '4', reps: '12', weight: 'BW', done: false },
        { id: 'ex-p7', name: 'side kick series', sets: '3', reps: '15', weight: 'BW', done: false },
      ],
    },
    JUE: {
      focus: 'elongación & respiración',
      exercises: [
        { id: 'ex-p8', name: 'spine stretch forward', sets: '3', reps: '10', weight: 'BW', done: false },
      ],
    },
    VIE: {
      focus: 'full body flow // control',
      exercises: [
        { id: 'ex-p9', name: 'teaser prep', sets: '3', reps: '8', weight: 'BW', done: false },
        { id: 'ex-p10', name: 'plank to pike lento', sets: '3', reps: '10', weight: 'BW', done: false },
      ],
    },
    SAB: { focus: 'caminata / aire libre', exercises: [] },
    DOM: { focus: 'descanso', exercises: [] },
  },

  running: {
    LUN: {
      focus: 'rodaje suave // zona 2',
      exercises: [
        { id: 'ex-r1', name: 'trote continuo ritmo cómodo', sets: '1', reps: '30m', weight: 'BW', done: false },
        { id: 'ex-r2', name: 'movilidad de tobillo y cadera', sets: '2', reps: '8m', weight: 'BW', done: false },
      ],
    },
    MAR: {
      focus: 'fuerza preventiva corredores',
      exercises: [
        { id: 'ex-r3', name: 'sentadilla búlgara', sets: '3', reps: '10', weight: 'BW', done: false },
        { id: 'ex-r4', name: 'elevación de gemelos', sets: '4', reps: '15', weight: 'BW', done: false },
      ],
    },
    MIE: {
      focus: 'series / cambios de ritmo',
      exercises: [
        { id: 'ex-r5', name: 'calentamiento + 6x400m rápidos', sets: '6', reps: '400m', weight: 'BW', done: false },
      ],
    },
    JUE: { focus: 'descanso activo', exercises: [] },
    VIE: {
      focus: 'rodaje técnico',
      exercises: [
        { id: 'ex-r6', name: '5 km ritmo constante', sets: '1', reps: '5km', weight: 'BW', done: false },
      ],
    },
    SAB: {
      focus: 'fondo largo semanal',
      exercises: [
        { id: 'ex-r7', name: 'tirada larga progresiva', sets: '1', reps: '45m', weight: 'BW', done: false },
      ],
    },
    DOM: { focus: 'recovery & stretching', exercises: [] },
  },

  yoga: {
    LUN: {
      focus: 'vinyasa flow // energía',
      exercises: [
        { id: 'ex-y1', name: 'saludos al sol A y B', sets: '4', reps: '5m', weight: 'BW', done: false },
        { id: 'ex-y2', name: 'apertura de cadera y pecho', sets: '1', reps: '15m', weight: 'BW', done: false },
      ],
    },
    MAR: { focus: 'respiración & pausa', exercises: [] },
    MIE: {
      focus: 'balance & core',
      exercises: [
        { id: 'ex-y3', name: 'práctica de equilibrio y postura', sets: '1', reps: '25m', weight: 'BW', done: false },
      ],
    },
    JUE: { focus: 'caminata suave', exercises: [] },
    VIE: {
      focus: 'yin yoga // descarga',
      exercises: [
        { id: 'ex-y4', name: 'posturas restaurativas en mat', sets: '1', reps: '30m', weight: 'BW', done: false },
      ],
    },
    SAB: { focus: 'libre', exercises: [] },
    DOM: { focus: 'descanso', exercises: [] },
  },
};

export function buildStarterPlan(answers) {
  const {
    focuses = ['habits'],
    doesSport = false,
    sportType = 'gym',
    age = '',
    weight = '',
    height = '',
  } = answers;

  const habits = [
    {
      id: `h-${Date.now()}-1`,
      time: '08:30',
      title: 'hidratación + reset matinal',
      subtitle: 'primer vaso de agua al despertar',
      category: 'HEALTH',
      target: 2000,
      step: 500,
      unit: 'ml',
      streak: 1,
      isEssential: true,
    },
  ];

  if (focuses.includes('study')) {
    habits.push({
      id: `h-${Date.now()}-2`,
      time: '10:30',
      title: 'bloque deep work / estudio',
      subtitle: 'enfoque sin notificaciones',
      category: 'STUDY',
      target: 90,
      step: 30,
      unit: 'min',
      streak: 1,
      isEssential: true,
    });
  }

  if (focuses.includes('habits')) {
    habits.push({
      id: `h-${Date.now()}-3`,
      time: '14:00',
      title: 'orden & skincare',
      subtitle: 'cuidado personal y espacio limpio',
      category: 'HEALTH',
      target: 1,
      step: 1,
      unit: '',
      streak: 1,
      isEssential: true,
    });
  }

  if (doesSport || focuses.includes('fitness')) {
    const sportLabels = {
      gym: 'sesión de gimnasio',
      pilates: 'clase / rutina de pilates',
      running: 'salir a correr',
      yoga: 'práctica de yoga / movilidad',
    };
    habits.push({
      id: `h-${Date.now()}-4`,
      time: '18:30',
      title: sportLabels[sportType] || 'entrenamiento del día',
      subtitle: 'registrar progreso en pestaña body',
      category: 'GYM',
      target: 1,
      step: 1,
      unit: '',
      streak: 1,
      isEssential: false,
    });
  }

  habits.push({
    id: `h-${Date.now()}-5`,
    time: '22:30',
    title: 'cierre del día sin pantallas',
    subtitle: 'lectura o journaling breve',
    category: 'NIGHT',
    target: 1,
    step: 1,
    unit: '',
    streak: 1,
    isEssential: false,
  });

  // Cálculo opcional de calorías sugeridas si cargó datos biométricos
  const numWeight = parseFloat(weight);
  const numHeight = parseFloat(height);
  const numAge = parseInt(age, 10);

  let kcalGoal = 1900;
  if (!isNaN(numWeight) && !isNaN(numHeight) && !isNaN(numAge)) {
    const bmr = 10 * numWeight + 6.25 * numHeight - 5 * numAge - 80;
    const activityFactor = doesSport ? 1.45 : 1.25;
    kcalGoal = Math.round(bmr * activityFactor);
  }

  const chosenSport = doesSport ? sportType : 'pilates';
  const routines = ROUTINES_BY_SPORT[chosenSport] || ROUTINES_BY_SPORT.gym;

  return {
    habits,
    routines,
    kcalGoal,
    initialWeight: !isNaN(numWeight) && numWeight > 0 ? numWeight : null,
    heightCm: !isNaN(numHeight) && numHeight > 0 ? numHeight : 168,
  };
}