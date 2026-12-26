import { ReactNode } from 'react';

/** On a phone the app fills the screen. The web preview (Stage.web.tsx) puts it in a phone. */
export const Stage = ({ children }: { children: ReactNode }) => <>{children}</>;
