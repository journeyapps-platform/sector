import {
  ActionMacroBehavior,
  ActionValidationState,
  EntityAction,
  EntityActionEvent,
  setupDeleteConfirmation
} from '@journeyapps/reactor-mod';
import { UserSession } from '../../core/UserSession';
import { DataBrowserEntities } from '../../entities';

export class LockSessionAction extends EntityAction<UserSession> {
  constructor() {
    super({
      id: 'LOCK_USER_SESSION',
      name: 'Lock session',
      icon: 'lock',
      target: DataBrowserEntities.USER_SESSION,
      batch: true,
      behavior: ActionMacroBehavior.DESTRUCTIVE,
      validators: [
        {
          validate: ({ targetEntity }: Partial<EntityActionEvent<UserSession>>) => {
            if (!targetEntity) return { type: ActionValidationState.DEFERRED };
            if (!targetEntity.canLock) return { type: ActionValidationState.HIDDEN };
            return { type: ActionValidationState.ALLOWED };
          }
        }
      ]
    });
    setupDeleteConfirmation({
      action: this,
      message: 'The user must authenticate again. Local app data will be kept.'
    });
  }

  batchTitle(count: number) {
    if (count === 1) return 'Lock 1 session';
    return `Lock ${count} sessions`;
  }

  async fireEvent({ targetEntity }: EntityActionEvent<UserSession>) {
    if (!targetEntity.canLock) return;
    const { connection, userId } = targetEntity.options;
    await connection.getSessionsClient().reauthenticateSession(targetEntity.request);
    connection.notifySessionsChanged(userId);
  }
}
