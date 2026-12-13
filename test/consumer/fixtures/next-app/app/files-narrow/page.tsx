import { Suspense } from 'react';
import { FilesNarrowFixture } from './FilesNarrowFixture';

export default function FilesNarrowPage() {
  return (
    <Suspense>
      <FilesNarrowFixture />
    </Suspense>
  );
}
