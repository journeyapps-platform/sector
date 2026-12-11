import * as React from 'react';
import {
  ComboBoxItem,
  ComboBoxStore2,
  InputContainerWidget,
  ioc,
  PanelButtonWidget,
  SimpleComboBoxDirective
} from '@journeyapps/reactor-mod';
import { EditQueryViewAction } from '../../../actions/query-views/EditQueryViewAction';
import { RemoveQueryViewAction } from '../../../actions/query-views/RemoveQueryViewAction';
import { QueryViewEntity } from '../../../core/query/QueryViewEntity';
import { QueryViewStore } from '../../../stores/QueryViewStore';

interface ViewControlsWidgetProps {
  view: QueryViewEntity;
  onSelectView: (view: QueryViewEntity) => void;
}

export const ViewControlsWidget: React.FC<ViewControlsWidgetProps> = ({ view, onSelectView }) => (
  <InputContainerWidget label="Column set">
    <PanelButtonWidget
      label={view.data.name}
      icon="columns"
      tooltip="Column sets"
      action={async (event) => {
        const views = ioc.get(QueryViewStore).getViews(view.definition);
        const children = views.map((item): ComboBoxItem => ({
          key: item.id,
          title: item.data.name,
          icon: item.id === view.id ? 'check' : 'columns',
          action: async () => onSelectView(item)
        }));
        const edit = EditQueryViewAction.get().representAsComboBoxItem({
          installAction: true,
          eventData: { targetEntity: view, onSelected: onSelectView }
        });
        const remove = RemoveQueryViewAction.get().representAsComboBoxItem({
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
