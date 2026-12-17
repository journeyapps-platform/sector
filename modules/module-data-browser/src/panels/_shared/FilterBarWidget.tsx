import * as React from 'react';
import { FieldBarWidget, type FieldOption } from './FieldBarWidget';
import { FilterWidget } from './FilterWidget';

export interface ActiveFilter<Key extends string> extends FieldOption<Key> {
  metadata: React.ReactNode;
  clear: () => void;
}

interface FilterBarWidgetProps<Key extends string> {
  fields: FieldOption<Key>[];
  filters: ActiveFilter<Key>[];
  edit: (key: Key, event: MouseEvent) => Promise<void>;
}

export function FilterBarWidget<Key extends string>({ fields, filters, edit }: FilterBarWidgetProps<Key>) {
  return (
    <FieldBarWidget label="Filters" addTitle="Add filter" fields={fields} onAdd={edit}>
      {filters.map((filter) => (
        <FilterWidget key={filter.key} filter={filter} edit={edit} />
      ))}
    </FieldBarWidget>
  );
}
