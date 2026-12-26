import { createContext, useContext } from 'react';
import { useWindowDimensions } from 'react-native';

/** Width of the app when it is drawn narrower than the window (the web preview's phone). */
export const FrameWidth = createContext<number | null>(null);
export function useFrameWidth() {
  const { width } = useWindowDimensions();
  return useContext(FrameWidth) ?? width;
}
