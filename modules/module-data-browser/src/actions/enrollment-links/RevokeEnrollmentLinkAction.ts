import {
  ActionMacroBehavior,
  ActionStore,
  ActionValidationState,
  EntityAction,
  EntityActionEvent,
  ioc,
  setupDeleteConfirmation
} from '@journeyapps/reactor-mod';
import { EnrollmentLink } from '../../core/EnrollmentLink';
import { DataBrowserEntities } from '../../entities';

export class RevokeEnrollmentLinkAction extends EntityAction<EnrollmentLink> {
  static ID = 'REVOKE_ENROLLMENT_LINK';

  static get() {
    return ioc.get(ActionStore).getActionByID<RevokeEnrollmentLinkAction>(this.ID);
  }

  constructor() {
    super({
      id: RevokeEnrollmentLinkAction.ID,
      name: 'Revoke enrollment link',
      icon: 'ban',
      target: DataBrowserEntities.ENROLLMENT_LINK,
      batch: true,
      behavior: ActionMacroBehavior.DESTRUCTIVE,
      validators: [
        {
          validate: ({ targetEntity }: Partial<EntityActionEvent<EnrollmentLink>>) => {
            if (!targetEntity) {
              return { type: ActionValidationState.DEFERRED };
            }
            if (!targetEntity.canRevoke) {
              return { type: ActionValidationState.HIDDEN };
            }
            return { type: ActionValidationState.ALLOWED };
          }
        }
      ]
    });
    setupDeleteConfirmation({
      action: this,
      message: 'This link will stop working immediately. Existing sessions will remain active.'
    });
  }

  batchTitle(count: number) {
    if (count === 1) {
      return 'Revoke 1 enrollment link';
    }
    return `Revoke ${count} enrollment links`;
  }

  async fireEvent({ targetEntity }: EntityActionEvent<EnrollmentLink>) {
    if (!targetEntity.canRevoke) {
      return;
    }
    const { connection } = targetEntity.options;
    await connection.getSessionsClient().deleteEnrollmentLink(targetEntity.request);
    return true as const;
  }
}
