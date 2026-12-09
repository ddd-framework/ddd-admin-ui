import type { ReactNode } from 'react';
import { ShellFixture } from '../shell/ShellFixture';

export default function ShellBottomLayout({ children }: { children: ReactNode }) {
  return <ShellFixture variant="bottom">{children}</ShellFixture>;
}
