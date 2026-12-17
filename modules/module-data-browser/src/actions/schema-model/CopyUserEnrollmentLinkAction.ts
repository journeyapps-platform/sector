import { JourneyAPIAdapter } from '@journeyapps/db';
import {
  DialogStore,
  EntityAction,
  EntityActionEvent,
  inject,
  NotificationStore,
  NotificationType
} from '@journeyapps/reactor-mod';
import { SchemaModelObject } from '../../core/SchemaModelObject';
import { DataBrowserEntities } from '../../entities';
import { savedUserValidator } from './ViewUserEnrollmentAction';

export class CopyUserEnrollmentLinkAction extends EntityAction<SchemaModelObject> {
  static ID = 'COPY_USER_ENROLLMENT_LINK';

  @inject(NotificationStore)
  accessor notifications: NotificationStore;

  @inject(DialogStore)
  accessor dialogs: DialogStore;

  constructor() {
    super({
      id: CopyUserEnrollmentLinkAction.ID,
      name: 'Copy enrollment link',
      icon: 'link',
      target: DataBrowserEntities.SCHEMA_MODEL_OBJECT,
      validators: [savedUserValidator]
    });
  }

  async fireEvent({ targetEntity }: EntityActionEvent<SchemaModelObject>) {
    const adapter = targetEntity.options.adapter as JourneyAPIAdapter;
    const model = encodeURIComponent(targetEntity.definition.key);
    const id = encodeURIComponent(targetEntity.id);
    let link: string;
    try {
      // The raw object response includes enrollment metadata that the DB adapter drops during conversion.
      const data = await adapter.apiGet(`${adapter.credentials.api4Url()}objects/${model}/${id}.json`);
      link = data.enrollment?.url?.trim();
    } catch {
      this.notifications.showNotification({
        type: NotificationType.ERROR,
        title: 'Could not load enrollment link',
        description: 'Check your access to this deployment and try again.'
      });
      return;
    }

    if (!link) {
      this.notifications.showNotification({
        type: NotificationType.INFO,
        title: 'No enrollment link available',
        description: 'Choose View enrollment to manage devices for this user.'
      });
      return;
    }

    try {
      await navigator.clipboard.writeText(link);
    } catch {
      await this.dialogs.showMessageDialog({
        title: 'Copy the enrollment link manually',
        message: link
      });
      return;
    }
    this.notifications.showNotification({
      type: NotificationType.SUCCESS,
      title: 'Enrollment link copied',
      description: targetEntity.data.display || targetEntity.id
    });
  }
}
