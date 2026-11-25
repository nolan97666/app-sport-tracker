import type { Exercise } from '../../types/exercise';

type Definition = Omit<Exercise, 'isCustom'>;

/** Abs, lower back and traps. */
export const CORE_EXERCISES: Definition[] = [
  // ---------- Abdominaux ----------
  {
    id: 'crunch',
    name: 'Crunch',
    primaryMuscle: 'abs',
    secondaryMuscles: [],
    equipment: 'bodyweight',
    type: 'isolation',
    description: 'Enroulement du buste pour le grand droit de l’abdomen.',
    instructions: [
      'Allongé sur le dos, genoux fléchis, mains près des tempes.',
      'Enroulez le haut du dos en rapprochant les côtes du bassin.',
      'Redescendez lentement.',
    ],
  },
  {
    id: 'cable-crunch',
    name: 'Crunch à la poulie',
    primaryMuscle: 'abs',
    secondaryMuscles: [],
    equipment: 'cable',
    type: 'isolation',
    description: 'Crunch lesté à genoux face à la poulie haute.',
    instructions: [
      'À genoux, corde tenue près de la tête.',
      'Enroulez le buste vers le sol en contractant les abdominaux.',
      'Revenez lentement.',
    ],
  },
  {
    id: 'hanging-leg-raise',
    name: 'Relevé de jambes suspendu',
    primaryMuscle: 'abs',
    secondaryMuscles: ['forearms'],
    equipment: 'bodyweight',
    type: 'isolation',
    description: 'Cible le bas des abdominaux.',
    instructions: [
      'Suspendu à une barre, jambes tendues.',
      'Montez les jambes en enroulant le bassin.',
      'Redescendez sans balancement.',
    ],
  },
  {
    id: 'plank',
    name: 'Gainage (planche)',
    primaryMuscle: 'abs',
    secondaryMuscles: ['shoulders', 'lowerBack'],
    equipment: 'bodyweight',
    type: 'isolation',
    description: 'Gainage statique. Saisissez la durée en secondes dans la colonne « Reps ».',
    instructions: [
      'En appui sur les avant-bras et les pointes de pieds.',
      'Gardez le corps aligné, abdominaux et fessiers contractés.',
      'Maintenez la position sans creuser le dos.',
    ],
  },
  {
    id: 'ab-wheel',
    name: 'Roue abdominale',
    primaryMuscle: 'abs',
    secondaryMuscles: ['shoulders', 'lowerBack'],
    equipment: 'other',
    type: 'compound',
    description: 'Gainage dynamique en extension.',
    instructions: [
      'À genoux, mains sur la roue.',
      'Roulez vers l’avant en gardant le dos neutre.',
      'Revenez en contractant les abdominaux.',
    ],
  },
  {
    id: 'russian-twist',
    name: 'Russian twist',
    primaryMuscle: 'abs',
    secondaryMuscles: [],
    equipment: 'other',
    type: 'isolation',
    description: 'Rotations du buste pour les obliques.',
    instructions: [
      'Assis, buste incliné vers l’arrière, pieds décollés ou au sol.',
      'Tournez le buste d’un côté puis de l’autre.',
      'Gardez le dos droit tout au long du mouvement.',
    ],
  },

  // ---------- Lombaires ----------
  {
    id: 'back-extension',
    name: 'Extension lombaire',
    primaryMuscle: 'lowerBack',
    secondaryMuscles: ['glutes', 'hamstrings'],
    equipment: 'bodyweight',
    type: 'isolation',
    description: 'Renforcement des érecteurs du rachis au banc à lombaires.',
    instructions: [
      'Hanches sur l’appui, chevilles bloquées.',
      'Descendez le buste, dos plat.',
      'Remontez jusqu’à l’alignement du corps sans hyper-extension.',
    ],
  },

  // ---------- Trapèzes ----------
  {
    id: 'barbell-shrug',
    name: 'Shrug (barre)',
    primaryMuscle: 'traps',
    secondaryMuscles: ['forearms'],
    equipment: 'barbell',
    type: 'isolation',
    description: 'Haussement d’épaules pour le haut des trapèzes.',
    instructions: [
      'Debout, barre tenue bras tendus.',
      'Montez les épaules vers les oreilles.',
      'Redescendez lentement.',
    ],
  },
  {
    id: 'dumbbell-shrug',
    name: 'Shrug (haltères)',
    primaryMuscle: 'traps',
    secondaryMuscles: ['forearms'],
    equipment: 'dumbbell',
    type: 'isolation',
    description: 'Haussement d’épaules avec haltères.',
    instructions: [
      'Debout, haltères le long du corps.',
      'Montez les épaules vers les oreilles.',
      'Redescendez de façon contrôlée.',
    ],
  },
];
