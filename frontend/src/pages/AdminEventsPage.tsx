import { useCallback, useState } from 'react';
import {
  addSeats,
  createEvent,
  deleteEvent,
  listEvents,
  searchEvents,
  updateEvent,
} from '../api/events';
import { AddSeatsForm } from '../components/events/AddSeatsForm';
import { CategoryBadge } from '../components/events/CategoryBadge';
import { EventForm } from '../components/events/EventForm';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { Icon } from '../components/ui/Icon';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { useAsync } from '../hooks/useAsync';
import { useToast } from '../hooks/useToast';
import type { Event, EventInput } from '../types';
import { diffEventInput } from '../utils/eventDiff';
import { errorMessage } from '../utils/errors';
import { hasStarted, isLowSeats, isSoldOut } from '../utils/eventStatus';
import { formatCurrency, formatDateTime } from '../utils/format';

type Dialog =
  | { kind: 'create' }
  | { kind: 'edit'; event: Event }
  | { kind: 'seats'; event: Event }
  | { kind: 'delete'; event: Event }
  | null;

export function AdminEventsPage() {
  const toast = useToast();
  const [includePast, setIncludePast] = useState(false);
  // Search without `from` returns past events too, which admins may want to manage.
  const fetcher = useCallback(() => (includePast ? searchEvents({}) : listEvents()), [includePast]);
  const { data, loading, error, reload } = useAsync(fetcher);
  const events = data ?? [];

  const [dialog, setDialog] = useState<Dialog>(null);
  const [deleting, setDeleting] = useState(false);
  const close = () => setDialog(null);

  async function handleCreate(input: EventInput) {
    const created = await createEvent(input);
    toast.success(`Created “${created.name}”.`);
    close();
    reload();
  }

  async function handleEdit(original: Event, input: EventInput) {
    const changes = diffEventInput(original, input);
    if (Object.keys(changes).length > 0) {
      await updateEvent(original.id, changes);
      toast.success(`Saved changes to “${input.name}”.`);
      reload();
    }
    close();
  }

  async function handleAddSeats(event: Event, seats: number) {
    const updated = await addSeats(event.id, seats);
    toast.success(`${event.name} now has ${updated.seatsAvailable} seats.`);
    close();
    reload();
  }

  async function handleDelete(event: Event) {
    setDeleting(true);
    try {
      await deleteEvent(event.id);
      toast.success(`Deleted “${event.name}”.`);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDeleting(false);
      close();
    }
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-violet">Box office</p>
          <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">Manage events</h1>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-soft">
            <input
              type="checkbox"
              checked={includePast}
              onChange={(e) => setIncludePast(e.target.checked)}
              className="h-4 w-4 accent-violet"
            />
            Include past events
          </label>
          <Button onClick={() => setDialog({ kind: 'create' })}>
            <Icon name="plus" /> New event
          </Button>
        </div>
      </header>

      {error ? (
        <ErrorBanner error={error} onRetry={reload} />
      ) : !loading && events.length === 0 ? (
        <EmptyState
          title="No events yet"
          message="Create the first event to open the box office."
          action={<Button onClick={() => setDialog({ kind: 'create' })}>New event</Button>}
        />
      ) : (
        <div className="surface overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <caption className="sr-only">Events</caption>
            <thead className="border-b border-ink/10 bg-paper-deep/50">
              <tr className="eyebrow text-ink-soft">
                <th scope="col" className="px-4 py-3 font-medium">
                  Event
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Starts
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  Price
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  Seats
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {loading && events.length === 0
                ? Array.from({ length: 4 }, (_, i) => (
                    <tr key={i}>
                      <td colSpan={5} className="px-4 py-4">
                        <Skeleton className="h-6 w-full" />
                      </td>
                    </tr>
                  ))
                : events.map((ev) => (
                    <tr key={ev.id} className="align-middle hover:bg-paper/60">
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <CategoryBadge category={ev.category} />
                          <span className="font-mono text-[11px] text-ink-faint">{ev.code}</span>
                        </div>
                        <p className="mt-1 font-semibold text-ink">{ev.name}</p>
                        <p className="text-xs text-ink-faint">{ev.venue}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-ink-soft">
                        {formatDateTime(ev.startsAt)}
                        {hasStarted(ev) && (
                          <span className="ml-2">
                            <Badge tone="muted">Past</Badge>
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-semibold">
                        {formatCurrency(ev.price)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {isSoldOut(ev) ? (
                          <Badge tone="stamp">Sold out</Badge>
                        ) : (
                          <span className={isLowSeats(ev) ? 'font-bold text-stamp-dark' : ''}>
                            {ev.seatsAvailable}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDialog({ kind: 'edit', event: ev })}
                            aria-label={`Edit ${ev.name}`}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDialog({ kind: 'seats', event: ev })}
                            aria-label={`Add seats to ${ev.name}`}
                          >
                            + Seats
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => setDialog({ kind: 'delete', event: ev })}
                            aria-label={`Delete ${ev.name}`}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={dialog?.kind === 'create'} onClose={close} title="New event" size="lg">
        <EventForm onSubmit={handleCreate} onCancel={close} />
      </Modal>

      {dialog?.kind === 'edit' && (
        <Modal open onClose={close} title="Edit event" description={dialog.event.code} size="lg">
          <EventForm
            initial={dialog.event}
            onSubmit={(input) => handleEdit(dialog.event, input)}
            onCancel={close}
          />
        </Modal>
      )}

      {dialog?.kind === 'seats' && (
        <Modal open onClose={close} title="Add seats" description={dialog.event.name} size="sm">
          <AddSeatsForm
            currentSeats={dialog.event.seatsAvailable}
            onSubmit={(seats) => handleAddSeats(dialog.event, seats)}
            onCancel={close}
          />
        </Modal>
      )}

      <ConfirmDialog
        open={dialog?.kind === 'delete'}
        title="Delete this event?"
        message={
          dialog?.kind === 'delete' && (
            <p>
              <strong className="text-ink">{dialog.event.name}</strong> will be removed permanently.
            </p>
          )
        }
        confirmLabel="Delete event"
        busy={deleting}
        onConfirm={() => dialog?.kind === 'delete' && handleDelete(dialog.event)}
        onCancel={close}
      />
    </div>
  );
}
