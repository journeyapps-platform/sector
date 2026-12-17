import {
  ActionMacroBehavior,
  ActionStore,
  ActionValidationState,
  EntityAction,
  EntityActionEvent,
  ioc,
  setupDeleteConfirmation
} from '@journeyapps/reactor-mod';
import { UserSession } from '../../core/UserSession';
import { DataBrowserEntities } from '../../entities';

export class LockSessionAction extends EntityAction<UserSession> {
  static ID = 'LOCK_USER_SESSION';

  static get() {
    return ioc.get(ActionStore).getActionByID<LockSessionAction>(this.ID);
  }

  constructor() {
    super({
      id: LockSessionAction.ID,
      name: 'Lock session',
      icon: 'lock',
      target: DataBrowserEntities.USER_SESSION,
      batch: true,
      behavior: ActionMacroBehavior.DESTRUCTIVE,
      validators: [
        {
          validate: ({ targetEntity }: Partial<EntityActionEvent<UserSession>>) => {
            if (!targetEntity) {
              return { type: ActionValidationState.DEFERRED };
            }
            if (!targetEntity.canLock) {
              return { type: ActionValidationState.HIDDEN };
            }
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
    if (count === 1) {
      return 'Lock 1 session';
    }
    return `Lock ${count} sessions`;
  }

  async fireEvent({ targetEntity }: EntityActionEvent<UserSession>) {
    if (!targetEntity.canLock) {
      return;
    }
    const { connection } = targetEntity.options;
    await connection.getSessionsClient().reauthenticateSession(targetEntity.request);
    return true as const;
  }
}
