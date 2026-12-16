'use client';

// T7: a package select inside a package dialog inside a package sheet. The dialog opens from a button in the open
// sheet, as a user opens it: Radix portals (react-portal 1.3, radix-ui 1.9) mount in the commit that opens them, so a
// sheet and a dialog opened in one commit (both defaultOpen) land in the body child first: the dialog under the sheet,
// on the same layer. A user never opens both at once.
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetTitle,
} from '@mgamadeus/ddd-admin-ui/primitives';

export function NestedOverlays() {
  const [value, setValue] = useState('');
  return (
    <Sheet defaultOpen>
      <SheetContent aria-describedby={undefined}>
        <SheetTitle>Sheet</SheetTitle>
        <Dialog>
          <DialogTrigger id="nested-dialog-trigger">Open dialog</DialogTrigger>
          <DialogContent>
            <DialogTitle>Dialog</DialogTitle>
            <DialogDescription>Pick a value.</DialogDescription>
            <Select value={value} onValueChange={setValue}>
              <SelectTrigger id="nested-trigger">
                <SelectValue placeholder="Pick" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="alpha">Alpha</SelectItem>
                <SelectItem value="beta">Beta</SelectItem>
              </SelectContent>
            </Select>
            <output id="nested-value">{value}</output>
          </DialogContent>
        </Dialog>
      </SheetContent>
    </Sheet>
  );
}
