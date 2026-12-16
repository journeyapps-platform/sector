import {
  ActionValidationState,
  BatchStore,
  ComboBoxItem,
  ComboBoxStore2,
  SimpleComboBoxDirective,
  ioc,
  System,
  TableRowContextMenuEvent
} from '@journeyapps/reactor-mod';
import { UserSession } from '../../core/UserSession';
import { DataBrowserEntities } from '../../entities';

export function showSessionMenu(
  entity: UserSession,
  selected: UserSession[],
  position: TableRowContextMenuEvent['position']
) {
  const definition = ioc.get(System).getDefinition<UserSession>(DataBrowserEntities.USER_SESSION);
  if (selected.length < 2 || !selected.includes(entity)) {
    return definition.showContextMenuForEntity(entity, position);
  }

  const items: ComboBoxItem[] = [];
  const batch = ioc.get(BatchStore);
  for (const action of batch.getBatchActionsForType(definition.type)) {
    const targets = selected.filter(
      (targetEntity) => action.validate({ targetEntity }).type === ActionValidationState.ALLOWED
    );
    if (!targets.length) continue;
    let title = `${action.options.name} [${targets.length}]`;
    if ('batchTitle' in action && typeof action.batchTitle === 'function') {
      title = action.batchTitle(targets.length);
    }
    items.push({
      key: action.id,
      title,
      color: 'orange',
      icon: action.options.icon,
      action: async () => {
        // Table selections belong to this panel. Restore Reactor's selection after the batch.
        const previous = batch.selections;
        batch.selectAll(targets.map((target) => definition.encode(target)));
        const current = batch.selections;
        try {
          await batch.batchProcessAction(action, position);
        } finally {
          if (batch.selections === current) batch.selectAll(previous);
        }
      }
    });
  }
  if (!items.length) {
    items.push({ key: 'empty', title: 'No actions available', disabled: true });
  }
  ioc.get(ComboBoxStore2).show(
    new SimpleComboBoxDirective({
      title: `${selected.length} sessions selected`,
      event: position,
      hideSearch: true,
      items
    })
  );
}
