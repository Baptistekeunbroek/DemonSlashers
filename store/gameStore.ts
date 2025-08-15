import { create } from 'zustand';

type Step = 'race' | 'breathingStyle' | 'demonArt';

type GameState = {
  step: Step;
  result: string | null;
  history: string[];
  spin: (resultLabel: string) => void; // Accepte le résultat de la roue
  reset: () => void;
};

export const useGameStore = create<GameState>((set, get) => ({
  step: 'race',
  result: null,
  history: [],
  
  spin: (resultLabel: string) => {
    const { step } = get();
    const options = {
      race: ['Humain', 'Démon'],
      breathingStyle: ['Eau', 'Feu', 'Tonnerre', 'Insecte', 'Vent'],
      demonArt: ['Sang', 'Glace', 'Ombre', 'Lame', 'Poison'],
    };

    // Vérifier que le résultat est valide
    if (!options[step].includes(resultLabel)) {
        console.log(resultLabel,"result");
      console.error(`Résultat invalide pour ${step}: ${resultLabel}`);
      return;
    }

    // Déterminer le prochain step
    let nextStep: Step = step;
    if (step === 'race') {
      nextStep = resultLabel === 'Humain' ? 'breathingStyle' : 'demonArt';
    }

    // Mettre à jour l'état
    set((state) => ({
      result: resultLabel,
      step: nextStep,
      history: [...state.history, `${step}: ${resultLabel}`],
    }));
  },

  reset: () => set({ step: 'race', result: null, history: [] }),
}));