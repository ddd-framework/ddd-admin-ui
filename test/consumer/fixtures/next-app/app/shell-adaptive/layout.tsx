import type { ReactNode } from 'react';
import { ShellFixture } from '../shell/ShellFixture';

export default function ShellAdaptiveLayout({ children }: { children: ReactNode }) {
  return <ShellFixture variant="adaptive">{children}</ShellFixture>;
}
