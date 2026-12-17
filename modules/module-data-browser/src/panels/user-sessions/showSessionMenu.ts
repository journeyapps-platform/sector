import type { TableRowContextMenuEvent } from '@journeyapps/reactor-mod';
import { showTableSelectionMenu } from '../_shared/showTableSelectionMenu';
import { UserSession } from '../../core/UserSession';
import { DataBrowserEntities } from '../../entities';

export function showSessionMenu(
  entity: UserSession,
  selected: UserSession[],
  position: TableRowContextMenuEvent['position']
) {
  return showTableSelectionMenu(DataBrowserEntities.USER_SESSION, 'sessions', entity, selected, position);
}
