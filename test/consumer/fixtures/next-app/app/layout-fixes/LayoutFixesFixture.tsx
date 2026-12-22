'use client';

// Layout fixes after 0.28.1 in the browser: a toast's action is clickable while a sheet is open (and the sheet stays
// open), the actions column of a table with a page-sticky header has one width in header and body, the toolbar's
// trailing controls stay within a 390 px screen, and the grid's minimum card width.
import { useMemo, useState } from 'react';
import { EntityListGrid, EntityListTable, EntityListToolbar, actionsColumn, type EntityListColumn } from '@mgamadeus/ddd-admin-ui/list';
import { notify } from '@mgamadeus/ddd-admin-ui/logic';
import { Button, Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@mgamadeus/ddd-admin-ui/primitives';

interface Row {
  id: string;
  name: string;
}

const ROWS: Row[] = Array.from({ length: 12 }, (_, index) => ({ id: `row-${index + 1}`, name: `Row ${index + 1}` }));

export function LayoutFixesFixture() {
  const [open, setOpen] = useState(false);
  const [actionRuns, setActionRuns] = useState(0);
  const columns = useMemo<EntityListColumn<Row>[]>(
    () => [
      { id: 'name', header: 'Name', cell: row => row.name, width: '1fr' },
      actionsColumn<Row>({
        cell: row => (
          <div className="flex gap-2">
            <Button type="button" size="sm" variant="secondary" aria-label={`Edit ${row.name}`}>Edit</Button>
            <Button type="button" size="sm" variant="secondary" aria-label={`Copy ${row.name}`}>Copy</Button>
          </div>
        ),
      }),
    ],
    []
  );
  return (
    <main className="space-y-6 p-4">
      <div id="toast-probe" data-action-runs={actionRuns} data-sheet-open={open ? 'true' : 'false'}>
        <Button type="button" id="open-sheet" onClick={() => setOpen(true)}>
          Open sheet
        </Button>
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Sheet</SheetTitle>
            <SheetDescription>A modal sheet.</SheetDescription>
          </SheetHeader>
          <div className="p-4">
            <Button
              type="button"
              id="raise-toast"
              onClick={() => notify.success('Saved', { duration: 60_000, action: { label: 'Undo', onClick: () => setActionRuns(count => count + 1) } })}
            >
              Raise toast
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <div id="toolbar-host" className="rounded-xl border p-3">
        <EntityListToolbar
          search={{ value: '', onChange: () => {} }}
          trailing={
            <div id="wide-trailing" className="flex w-[460px] items-center gap-2 rounded-full border px-3 py-1">
              <span className="min-w-0 truncate">A scope picker with a long label that does not fit a phone</span>
            </div>
          }
        />
      </div>

      <div id="grid-host">
        <EntityListGrid items={ROWS.slice(0, 4)} getRowKey={row => row.id} minCardWidth={200} renderCard={({ item }) => <div className="surface p-4">{item.name}</div>} />
      </div>

      <div id="actions-table">
        <EntityListTable items={ROWS} getRowKey={row => row.id} columns={columns} stickyHeader="page" />
      </div>
    </main>
  );
}
