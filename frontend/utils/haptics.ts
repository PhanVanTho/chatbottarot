import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

/**
 * Triggers light haptic feedback when hovering or focusing on a tarot card
 */
export const triggerCardHoverHaptic = async (): Promise<void> => {
  try {
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(10);
      } catch {}
    }
  }
};

/**
 * Triggers medium mystical haptic pulse when selecting/drawing a tarot card
 */
export const triggerCardSelectHaptic = async (): Promise<void> => {
  try {
    await Haptics.impact({ style: ImpactStyle.Medium });
  } catch {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([25, 45, 30]);
      } catch {}
    }
  }
};

/**
 * Triggers successful completion haptic when all 3 cards have been revealed
 */
export const triggerSpreadCompleteHaptic = async (): Promise<void> => {
  try {
    await Haptics.notification({ type: NotificationType.Success });
  } catch {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([40, 60, 50, 60, 40]);
      } catch {}
    }
  }
};

