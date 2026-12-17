import * as React from 'react';
import { AuditEventActorType } from '@ja-platform/sdk-backend-v4';
import {
  ComboBoxItem,
  ComboBoxStore2,
  DialogStore,
  InputContainerWidget,
  ioc,
  MetadataWidget,
  SimpleComboBoxDirective,
  styled,
  SurfaceWidget,
  TabSelectionWidget
} from '@journeyapps/reactor-mod';
import { action } from 'mobx';
import { observer } from 'mobx-react';
import type { FieldOption } from '../_shared/FieldBarWidget';
import { FilterBarWidget } from '../_shared/FilterBarWidget';
import type { AuditFilters, AuditLogsPanelModel } from './AuditLogsPanelFactory';
import { AuditGrouping } from './groupAuditEvents';

const fields: FieldOption<keyof AuditFilters>[] = [
  { key: 'model', label: 'Model' },
  { key: 'object_id', label: 'Object ID' },
  { key: 'event_key', label: 'Event' },
  { key: 'actor_type', label: 'Actor type' },
  { key: 'actor_name', label: 'Actor name' }
];

const groupings = [
  { key: AuditGrouping.NONE, name: 'No grouping' },
  { key: AuditGrouping.HOUR, name: 'Hour' },
  { key: AuditGrouping.DAY, name: 'Day' }
];

async function getChoices(model: AuditLogsPanelModel, key: keyof AuditFilters): Promise<ComboBoxItem[]> {
  const connection = model.connection;
  switch (key) {
    case 'actor_type':
      return Object.values(AuditEventActorType).map((type) => ({ key: type, title: type }));
    case 'model':
      await connection.ensureOnline();
      return connection.schema_models.items.map((item) => ({
        key: item.key,
        title: item.definition.label || item.key,
        description: item.key
      }));
    case 'event_key': {
      const { categories } = await connection.getAuditEventsClient().getAuditEventCategories();
      return categories.flatMap((category) => [
        { key: category.key, title: `All ${category.description}`, group: category.description },
        ...category.children.map((child) => ({
          key: child.full_key,
          title: child.description,
          group: category.description
        }))
      ]);
    }
    default:
      return [];
  }
}

interface AuditControlsWidgetProps {
  model: AuditLogsPanelModel;
  children?: React.ReactNode;
}

export const AuditControlsWidget = observer(({ model, children }: AuditControlsWidgetProps) => {
  const edit = async (key: keyof AuditFilters, event: MouseEvent) => {
    const { label } = fields.find((field) => field.key === key);
    // Audit access can be available without permission to read the schema.
    const items = await getChoices(model, key).catch(() => []);
    if (items.length) {
      const menu = await ioc.get(ComboBoxStore2).show(new SimpleComboBoxDirective({ title: label, event, items }));
      const selected = menu.getSelectedItem();
      if (selected) {
        model.setFilter(key, selected.key);
      }
      return;
    }
    let title = label;
    if (key === 'actor_name') {
      title = 'Actor name starts with (case sensitive)';
    }
    if (key === 'event_key') {
      title = 'Event key or category';
    }
    const value = await ioc.get(DialogStore).showInputDialog({ title, initialValue: model.filters[key] });
    if (value?.trim()) {
      model.setFilter(key, value.trim());
    }
  };
  return (
    <>
      <FilterBarWidget
        fields={fields}
        edit={edit}
        filters={fields
          .filter(({ key }) => model.filters[key])
          .map(({ key, label }) => ({
            key,
            label,
            metadata: (
              <MetadataWidget active label={key === 'actor_name' ? 'Starts with' : '='} value={model.filters[key]} />
            ),
            clear: () => model.setFilter(key)
          }))}
      />
      <InputContainerWidget label="Group by">
        <GroupControls>
          <TabSelectionWidget
            compact
            tabs={groupings}
            selected={model.grouping}
            tabSelected={action((key: AuditGrouping) => {
              model.grouping = key;
            })}
          />
          {children}
        </GroupControls>
      </InputContainerWidget>
    </>
  );
});

const GroupControls = styled(SurfaceWidget)`
  display: flex;
  align-items: center;
`;
