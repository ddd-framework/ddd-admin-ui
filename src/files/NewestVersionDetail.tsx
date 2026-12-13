'use client';

import { useTranslate } from '../i18n/useTranslate.ts';
import { formatBytes, type FileView, newestVersionDetailPartsOf } from './fileView.ts';

/**
 * The line under the state of a file's newest version: its number and why it is not current. A version above the
 * size limit of the malware check names the limit; a reason the server sent with a code is never shown as its raw text.
 */
export const NewestVersionDetail = ({ file }: { file: FileView }) => {
  const { t } = useTranslate();
  const detailParts = newestVersionDetailPartsOf(
    file,
    versionNumber => t('Version %number%', { replacements: { number: versionNumber } }),
    () =>
      file.newestVersionScanLimitBytes
        ? t('Limit of the malware check: %limit%', { replacements: { limit: formatBytes(file.newestVersionScanLimitBytes) } })
        : null
  );
  if (detailParts.length === 0) return null;
  return <span className="mt-1 block text-muted-foreground">{detailParts.join(' · ')}</span>;
};
