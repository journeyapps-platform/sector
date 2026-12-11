import type * as React from 'react';
import { ComboBoxItem, ComboBoxStore2, ioc, SimpleComboBoxDirective } from '@journeyapps/reactor-mod';
import { ColumnSetEntity } from '../../core/query/ColumnSetEntity';
import type { SimpleQueryFilterState } from '../../core/query/query-simple/SimpleQueryFilterState';
import { ColumnSetStore } from '../../stores/ColumnSetStore';
import { SchemaColumnNaming, SchemaColumnNamingPreference } from '../../preferences/SchemaColumnNamingPreference';

interface ColumnMenuOptions {
  event: React.MouseEvent;
  field: string;
  filterState?: SimpleQueryFilterState;
  view: ColumnSetEntity;
  onQueryChange?: () => void;
}

export async function showColumnMenu({ event, field, filterState, view, onQueryChange }: ColumnMenuOptions) {
  event.preventDefault();
  event.stopPropagation();
  const fields = view.getColumnOptions();
  const keys = Object.keys(fields);
  const visible = keys.filter((key) => view.isColumnVisible(key));
  const store = ioc.get(ColumnSetStore);
  const naming = SchemaColumnNamingPreference.get();
  const useSchemaNames = naming.value === SchemaColumnNaming.NAME;
  const getCurrentView = () => store.getViews(view.definition).find((entry) => entry.id === view.id);
  const items: ComboBoxItem[] = [
    {
      key: 'hide',
      group: 'Columns',
      title: 'Hide column',
      icon: 'eye-slash',
      disabled: visible.length <= 1,
      action: async () => {
        const current = getCurrentView();
        if (!current) {
          return;
        }
        const remaining = Object.keys(current.getColumnOptions()).filter(
          (key) => key !== field && current.isColumnVisible(key)
        );
        if (remaining.length) {
          await store.updateView(current, remaining);
        }
      }
    },
    {
      key: 'reset-columns',
      group: 'Columns',
      title: 'Reset columns',
      icon: 'undo',
      disabled: visible.length === keys.length,
      action: async () => {
        const current = getCurrentView();
        if (current) {
          await store.updateView(current, Object.keys(current.getColumnOptions()));
        }
      }
    },
    {
      key: 'column-naming',
      group: 'Display',
      title: 'Use schema names',
      icon: useSchemaNames ? 'check-square' : 'square',
      action: async () => naming.setValue(useSchemaNames ? SchemaColumnNaming.LABEL : SchemaColumnNaming.NAME)
    }
  ];

  const filter = filterState?.getFilter(field);
  if (filterState?.getFilterableFields().some((entry) => entry.key === field)) {
    items.push({
      key: 'filter',
      group: 'Filters',
      title: filter ? 'Edit filter' : 'Add filter',
      icon: 'filter',
      action: async () => {
        if (await filterState.setupFilterForField(field, event.nativeEvent)) {
          onQueryChange?.();
        }
      }
    });
  }
  if (filter) {
    items.push({
      key: 'clear-filter',
      group: 'Filters',
      title: 'Clear filter',
      icon: 'trash',
      action: async () => {
        filter.delete();
        onQueryChange?.();
      }
    });
  }
  await ioc.get(ComboBoxStore2).show(new SimpleComboBoxDirective({ title: fields[field] || field, event, items }));
}
