import * as React from 'react';
import { ComboBoxStore2, ioc, SimpleComboBoxDirective, styled } from '@journeyapps/reactor-mod';
import { FieldChipWidget } from './FieldChipWidget';
import type { ActiveFilter } from './FilterBarWidget';

interface FilterWidgetProps<Key extends string> {
  filter: ActiveFilter<Key>;
  edit: (key: Key, event: MouseEvent) => Promise<void>;
}

export function FilterWidget<Key extends string>({ filter, edit }: FilterWidgetProps<Key>) {
  const showContextMenu = async (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const directive = await ioc.get(ComboBoxStore2).show(
      new SimpleComboBoxDirective({
        title: filter.label,
        event,
        items: [
          { key: 'edit', title: 'Edit filter', icon: 'pencil' },
          { key: 'clear', title: 'Clear filter', icon: 'trash' }
        ]
      })
    );
    const selected = directive.getSelectedItem();
    if (selected?.key === 'edit') {
      await edit(filter.key, event.nativeEvent);
    }
    if (selected?.key === 'clear') {
      filter.clear();
    }
  };

  return (
    <FieldChipWidget
      onContextMenu={showContextMenu}
      removeTooltip={`Clear ${filter.label} filter`}
      onRemove={filter.clear}
    >
      <S.MetaDataGroup onClick={(event) => edit(filter.key, event.nativeEvent)}>
        <S.FilterLabel>{filter.label}</S.FilterLabel>
        {filter.metadata}
      </S.MetaDataGroup>
    </FieldChipWidget>
  );
}

namespace S {
  export const MetaDataGroup = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    padding: 0 2px;
    cursor: pointer;
    flex-shrink: 0;
  `;

  export const FilterLabel = styled.div`
    font-size: 12px;
    color: ${(p) => p.theme.text.secondary};
    padding-right: 4px;
  `;
}
