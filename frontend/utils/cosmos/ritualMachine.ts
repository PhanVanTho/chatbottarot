import { TarotCard } from '../../types';

export type RitualPhase =
  | 'idle'
  | 'gather'
  | 'cutInterleave'
  | 'redeal'
  | 'sphere'
  | 'collapse';

export type SpreadSlotIndex = 0 | 1 | 2;

export interface RitualState<T = TarotCard> {
  deck: T[];
  phase: RitualPhase;
  pickedIndices: number[];
  revealedSlots: [boolean, boolean, boolean];
  activeSlot: SpreadSlotIndex | null;
  shuffleCount: number;
  selectedField: string;
  context: string;
}

export type RitualAction<T = TarotCard> =
  | { type: 'SET_DECK'; deck: T[] }
  | { type: 'ENTER_SPHERE' }
  | { type: 'START_SHUFFLE' }
  | { type: 'ENTER_CUT_INTERLEAVE' }
  | { type: 'ENTER_REDEAL' }
  | { type: 'FINISH_SHUFFLE'; shuffledDeck?: T[] }
  | { type: 'PICK_CARD'; cardIndex: number }
  | { type: 'ENTER_COLLAPSE' }
  | { type: 'QUICK_PICK_3'; indices: number[] }
  | { type: 'ACTIVATE_SLOT'; slot: SpreadSlotIndex }
  | { type: 'REVEAL_ALL' }
  | { type: 'SET_FIELD'; field: string }
  | { type: 'SET_CONTEXT'; context: string }
  | { type: 'RESET_SELECTION' };

export const SPREAD_POSITIONS_VI = ['Quá Khứ', 'Hiện Tại', 'Tương Lai'] as const;
export const SPREAD_POSITIONS_EN = ['Past', 'Present', 'Future'] as const;

export function shuffleDeckArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createInitialRitualState<T = TarotCard>(
  initialDeck: T[] = [],
  initialPhase: RitualPhase = 'idle'
): RitualState<T> {
  return {
    deck: initialDeck,
    phase: initialPhase,
    pickedIndices: [],
    revealedSlots: [false, false, false],
    activeSlot: null,
    shuffleCount: 0,
    selectedField: 'Tình cảm',
    context: '',
  };
}

export function ritualReducer<T = TarotCard>(
  state: RitualState<T>,
  action: RitualAction<T>
): RitualState<T> {
  switch (action.type) {
    case 'SET_DECK':
      return {
        ...state,
        deck: action.deck,
      };

    case 'ENTER_SPHERE':
      return {
        ...state,
        phase: 'sphere',
      };

    case 'START_SHUFFLE':
      return {
        ...state,
        phase: 'gather',
        pickedIndices: [],
        revealedSlots: [false, false, false],
        activeSlot: null,
        shuffleCount: state.shuffleCount + 1,
      };

    case 'ENTER_CUT_INTERLEAVE':
      return {
        ...state,
        phase: 'cutInterleave',
      };

    case 'ENTER_REDEAL':
      return {
        ...state,
        phase: 'redeal',
      };

    case 'FINISH_SHUFFLE':
      return {
        ...state,
        deck: action.shuffledDeck ?? shuffleDeckArray(state.deck),
        phase: 'sphere',
      };

    case 'PICK_CARD': {
      if (state.phase !== 'sphere') return state;
      if (
        state.pickedIndices.length >= 3 ||
        state.pickedIndices.includes(action.cardIndex) ||
        action.cardIndex < 0 ||
        action.cardIndex >= state.deck.length
      ) {
        return state;
      }
      const nextPicked = [...state.pickedIndices, action.cardIndex];
      return {
        ...state,
        pickedIndices: nextPicked,
      };
    }

    case 'ENTER_COLLAPSE': {
      if (state.pickedIndices.length < 3) return state;
      return {
        ...state,
        phase: 'collapse',
      };
    }

    case 'QUICK_PICK_3': {
      if (state.phase !== 'sphere') return state;
      const merged = [...state.pickedIndices];
      for (const idx of action.indices) {
        if (merged.length >= 3) break;
        if (!merged.includes(idx) && idx >= 0 && idx < state.deck.length) {
          merged.push(idx);
        }
      }
      return {
        ...state,
        pickedIndices: merged,
        phase: merged.length === 3 ? 'collapse' : state.phase,
      };
    }

    case 'ACTIVATE_SLOT': {
      if (state.pickedIndices[action.slot] === undefined) return state;
      const nextRevealed: [boolean, boolean, boolean] = [...state.revealedSlots] as [
        boolean,
        boolean,
        boolean
      ];
      nextRevealed[action.slot] = true;
      return {
        ...state,
        revealedSlots: nextRevealed,
        activeSlot: action.slot,
      };
    }

    case 'REVEAL_ALL': {
      if (state.pickedIndices.length < 3) return state;
      return {
        ...state,
        revealedSlots: [true, true, true],
        activeSlot: state.activeSlot ?? 2,
      };
    }

    case 'SET_FIELD':
      return { ...state, selectedField: action.field };

    case 'SET_CONTEXT':
      return { ...state, context: action.context };

    case 'RESET_SELECTION':
      return {
        ...state,
        phase: 'sphere',
        pickedIndices: [],
        revealedSlots: [false, false, false],
        activeSlot: null,
      };

    default:
      return state;
  }
}

export function pickRandomRemainingIndices(deckLength: number, alreadyPicked: number[], targetCount = 3): number[] {
  const result: number[] = [];
  const used = new Set(alreadyPicked);
  const available: number[] = [];
  for (let i = 0; i < deckLength; i++) {
    if (!used.has(i)) available.push(i);
  }
  while (alreadyPicked.length + result.length < targetCount && available.length > 0) {
    const rIdx = Math.floor(Math.random() * available.length);
    result.push(available[rIdx]);
    available.splice(rIdx, 1);
  }
  return result;
}

