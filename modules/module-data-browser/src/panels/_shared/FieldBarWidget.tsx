import * as React from 'react';
import {
  ComboBoxStore2,
  InputContainerWidget,
  ioc,
  PanelButtonWidget,
  SimpleComboBoxDirective,
  styled
} from '@journeyapps/reactor-mod';

export interface FieldOption<Key extends string> {
  key: Key;
  label: string;
  group?: string;
}

interface FieldBarWidgetProps<Key extends string> {
  label: string;
  addTitle: string;
  fields: FieldOption<Key>[];
  onAdd: (key: Key, event: MouseEvent) => void | Promise<void>;
  children: React.ReactNode;
}

export function FieldBarWidget<Key extends string>({
  label,
  addTitle,
  fields,
  onAdd,
  children
}: FieldBarWidgetProps<Key>) {
  const showMenu = async (event: React.MouseEvent) => {
    if (!fields.length) {
      return;
    }
    const directive = await ioc.get(ComboBoxStore2).show(
      new SimpleComboBoxDirective({
        title: addTitle,
        event,
        items: fields.map(({ key, label, group }) => ({ key, title: label, group }))
      })
    );
    const selected = directive.getSelectedItem();
    if (selected) {
      await onAdd(selected.key, event.nativeEvent);
    }
  };

  return (
    <InputContainerWidget label={label}>
      <S.Group>
        <PanelButtonWidget icon="plus" tooltip={addTitle} action={(event) => showMenu(event as React.MouseEvent)} />
        {children}
      </S.Group>
    </InputContainerWidget>
  );
}

namespace S {
  export const Group = styled.div`
    display: flex;
    align-items: center;
    gap: 5px;
    flex-wrap: wrap;
  `;
}
