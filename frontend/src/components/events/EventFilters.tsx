import { type EventFilterValues, hasActiveFilters } from '../../hooks/useEvents';
import { CATEGORIES } from '../../types';
import { CATEGORY_META } from '../../utils/category';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';

interface EventFiltersProps {
  values: EventFilterValues;
  onChange: (values: EventFilterValues) => void;
  onReset: () => void;
}

export function EventFilters({ values, onChange, onReset }: EventFiltersProps) {
  const set = <K extends keyof EventFilterValues>(key: K, value: EventFilterValues[K]) =>
    onChange({ ...values, [key]: value });

  return (
    <form
      role="search"
      aria-label="Filter events"
      onSubmit={(e) => e.preventDefault()}
      className="surface p-4 sm:p-5"
    >
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-[2.35rem] text-ink-faint">
          <Icon name="search" className="h-5 w-5" />
        </span>
        <Input
          label="Search events"
          type="search"
          placeholder="Artist, show, conference…"
          value={values.q}
          onChange={(e) => set('q', e.target.value)}
          className="h-12 pl-10 text-base"
        />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <div className="col-span-2 md:col-span-1 lg:col-span-2">
          <Input
            label="Venue"
            placeholder="Any venue"
            value={values.venue}
            onChange={(e) => set('venue', e.target.value)}
          />
        </div>
        <div className="col-span-2 md:col-span-1">
          <Select
            label="Category"
            value={values.category}
            onChange={(e) => set('category', e.target.value as EventFilterValues['category'])}
          >
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_META[c].label}
              </option>
            ))}
          </Select>
        </div>
        <Input
          label="From"
          type="date"
          value={values.from}
          max={values.to || undefined}
          onChange={(e) => set('from', e.target.value)}
        />
        <Input
          label="To"
          type="date"
          value={values.to}
          min={values.from || undefined}
          onChange={(e) => set('to', e.target.value)}
        />
        <div className="col-span-2 grid grid-cols-2 gap-3 md:col-span-1 lg:col-span-6 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
          <Input
            label="Min price (₹)"
            type="number"
            inputMode="decimal"
            min={0}
            value={values.minPrice}
            onChange={(e) => set('minPrice', e.target.value)}
          />
          <Input
            label="Max price (₹)"
            type="number"
            inputMode="decimal"
            min={0}
            value={values.maxPrice}
            onChange={(e) => set('maxPrice', e.target.value)}
          />
          <Button
            variant="ghost"
            onClick={onReset}
            disabled={!hasActiveFilters(values)}
            className="col-span-2 lg:col-span-1"
          >
            Clear filters
          </Button>
        </div>
      </div>
    </form>
  );
}
