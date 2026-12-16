import {
  ActionMacroBehavior,
  ActionValidationState,
  EntityAction,
  EntityActionEvent,
  setupDeleteConfirmation
} from '@journeyapps/reactor-mod';
import { UserSession } from '../../core/UserSession';
import { DataBrowserEntities } from '../../entities';

export class WipeSessionAction extends EntityAction<UserSession> {
  constructor() {
    super({
      id: 'WIPE_USER_SESSION',
      name: 'Wipe session and local app data',
      icon: 'eraser',
      target: DataBrowserEntities.USER_SESSION,
      batch: true,
      behavior: ActionMacroBehavior.DESTRUCTIVE,
      validators: [
        {
          validate: ({ targetEntity }: Partial<EntityActionEvent<UserSession>>) => {
            if (!targetEntity) return { type: ActionValidationState.DEFERRED };
            if (!targetEntity.canWipe) return { type: ActionValidationState.HIDDEN };
            return { type: ActionValidationState.ALLOWED };
          }
        }
      ]
    });
    setupDeleteConfirmation({
      action: this,
      message:
        'This signs the device out and wipes local app data, including any unsynced changes. This cannot be undone.'
    });
  }

  batchTitle(count: number) {
    if (count === 1) return 'Wipe 1 session and local app data';
    return `Wipe ${count} sessions and local app data`;
  }

  async fireEvent({ targetEntity }: EntityActionEvent<UserSession>) {
    if (!targetEntity.canWipe) return;
    const { connection, userId } = targetEntity.options;
    await connection.getSessionsClient().wipeSession(targetEntity.request);
    connection.notifySessionsChanged(userId);
  }
}
