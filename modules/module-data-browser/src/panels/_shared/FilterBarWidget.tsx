import * as React from 'react';
import {
  ComboBoxStore2,
  InputContainerWidget,
  ioc,
  PanelButtonMode,
  PanelButtonWidget,
  SimpleComboBoxDirective,
  styled
} from '@journeyapps/reactor-mod';

interface FilterBarWidgetProps<K extends string> {
  fields: { key: K; label: string; group?: string }[];
  filters: { key: K; label: string; metadata: React.ReactNode; clear: () => void }[];
  edit: (key: K, event: MouseEvent) => Promise<void>;
}

export function FilterBarWidget<K extends string>({ fields, filters, edit }: FilterBarWidgetProps<K>) {
  const showAddFilterMenu = async (event: React.MouseEvent) => {
    if (fields.length === 0) {
      return;
    }
    const directive = await ioc.get(ComboBoxStore2).show(
      new SimpleComboBoxDirective({
        title: 'Add filter',
        event,
        items: fields.map(({ key, label, group }) => ({ key, title: label, group }))
      })
    );
    const selected = directive.getSelectedItem();
    if (selected) await edit(selected.key, event.nativeEvent);
  };

  return (
    <InputContainerWidget label="Filters">
      <S.Group>
        <PanelButtonWidget
          icon="plus"
          tooltip="Add filter"
          action={async (event) => {
            await showAddFilterMenu(event as React.MouseEvent);
          }}
        />
        {filters.map((entry) => {
          const { key, label } = entry;
          return (
            <S.FilterItem
              key={key}
              onContextMenu={async (event) => {
                event.preventDefault();
                event.stopPropagation();
                const directive = await ioc.get(ComboBoxStore2).show(
                  new SimpleComboBoxDirective({
                    title: label,
                    event,
                    items: [
                      { key: 'edit', title: 'Edit filter', icon: 'pencil' },
                      { key: 'clear', title: 'Clear filter', icon: 'trash' }
                    ]
                  })
                );
                const selected = directive.getSelectedItem();
                if (selected?.key === 'edit') await edit(key, event.nativeEvent);
                if (selected?.key === 'clear') entry.clear();
              }}
            >
              <S.MetaDataGroup
                onClick={async (event) => {
                  await edit(key, event.nativeEvent);
                }}
              >
                <S.FilterLabel>{label}</S.FilterLabel>
                {entry.metadata}
              </S.MetaDataGroup>
              <S.CloseButton
                mode={PanelButtonMode.LINK}
                icon="close"
                tooltip={`Clear ${label} filter`}
                action={async () => {
                  entry.clear();
                }}
              />
            </S.FilterItem>
          );
        })}
      </S.Group>
    </InputContainerWidget>
  );
}

namespace S {
  export const Group = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    column-gap: 5px;
    row-gap: 5px;
    flex-wrap: wrap;
  `;

  export const MetaDataGroup = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    padding: 0 2px;
    cursor: pointer;
    flex-shrink: 0;
  `;

  export const FilterItem = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    padding: 0 3px;
  `;

  export const CloseButton = styled(PanelButtonWidget)`
    padding: 2px;
  `;

  export const FilterLabel = styled.div`
    font-size: 12px;
    color: ${(p) => p.theme.text.secondary};
    padding-right: 4px;
  `;
}
