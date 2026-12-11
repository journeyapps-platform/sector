import * as React from 'react';
import {
  ComboBoxItem,
  ComboBoxStore2,
  InputContainerWidget,
  ioc,
  PanelButtonWidget,
  SimpleComboBoxDirective
} from '@journeyapps/reactor-mod';
import { EditColumnSetAction } from '../../../actions/column-sets/EditColumnSetAction';
import { RemoveColumnSetAction } from '../../../actions/column-sets/RemoveColumnSetAction';
import { ColumnSetEntity } from '../../../core/query/ColumnSetEntity';
import { ColumnSetStore } from '../../../stores/ColumnSetStore';

interface ColumnSetControlsWidgetProps {
  view: ColumnSetEntity;
  onSelectView: (view: ColumnSetEntity) => void;
}

export const ColumnSetControlsWidget: React.FC<ColumnSetControlsWidgetProps> = ({ view, onSelectView }) => (
  <InputContainerWidget label="Column set">
    <PanelButtonWidget
      label={view.data.name}
      icon="columns"
      tooltip="Column sets"
      action={async (event) => {
        const views = ioc.get(ColumnSetStore).getViews(view.definition);
        const children = views.map((item): ComboBoxItem => ({
          key: item.id,
          title: item.data.name,
          icon: item.id === view.id ? 'check' : 'columns',
          action: async () => onSelectView(item)
        }));
        const edit = EditColumnSetAction.get().representAsComboBoxItem({
          installAction: true,
          eventData: { targetEntity: view, onSelected: onSelectView }
        });
        const remove = RemoveColumnSetAction.get().representAsComboBoxItem({
          installAction: true,
          eventData: { targetEntity: view }
        });
        const items: ComboBoxItem[] = [
          { key: 'switch-view', title: 'Switch column set', icon: 'list', children },
          edit
        ];
        if (remove) {
          items.push(remove);
        }
        await ioc.get(ComboBoxStore2).show(
          new SimpleComboBoxDirective({
            title: 'Column sets',
            event,
            items
          })
        );
      }}
    />
  </InputContainerWidget>
);
