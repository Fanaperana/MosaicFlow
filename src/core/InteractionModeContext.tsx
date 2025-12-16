import { createContext, useContext } from 'react';
import { InteractionMode } from './types';

interface InteractionModeContextType {
  interactionMode: InteractionMode;
}

export const InteractionModeContext = createContext<InteractionModeContextType>({
  interactionMode: 'select',
});

export function useInteractionMode() {
  return useContext(InteractionModeContext);
}
