import * as React from 'react';
import { SimpleQuery, SimpleQuerySort } from '../../../core/query/query-simple/SimpleQuery';
import { FieldBarWidget } from '../../_shared/FieldBarWidget';
import { SortChipWidget } from './SortChipWidget';

export interface SortControlsWidgetProps {
  simpleQuery: SimpleQuery;
  goToPage?: (index: number) => any;
}

export function SortControlsWidget({ simpleQuery, goToPage }: SortControlsWidgetProps) {
  const { sortState } = simpleQuery;
  const fields = sortState.getSortableFields();
  const available = fields.filter((field) => !sortState.getSort(field.key));

  return (
    <FieldBarWidget
      label="Sort"
      addTitle="Add sort"
      fields={available}
      onAdd={(key) => {
        sortState.addSort(SimpleQuerySort.create(key));
        goToPage?.(0);
      }}
    >
      {sortState.sorts.map((sort) => (
        <SortChipWidget
          key={sort.field}
          sort={sort}
          label={fields.find((field) => field.key === sort.field)?.label || sort.field}
          onToggle={() => {
            sort.toggle();
            goToPage?.(0);
          }}
          onRemove={() => {
            sort.remove();
            goToPage?.(0);
          }}
          onDropBefore={(sourceField) => {
            sortState.moveSortBefore(sourceField, sort.field);
            goToPage?.(0);
          }}
        />
      ))}
    </FieldBarWidget>
  );
}
