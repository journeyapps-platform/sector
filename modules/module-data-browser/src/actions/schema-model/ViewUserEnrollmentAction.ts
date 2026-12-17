import {
  ActionStore,
  ActionValidationState,
  EntityAction,
  EntityActionEvent,
  ioc,
  ValidationResult
} from '@journeyapps/reactor-mod';
import { JourneyAPIAdapter } from '@journeyapps/db';
import { SchemaModelObject } from '../../core/SchemaModelObject';
import { DataBrowserEntities } from '../../entities';

export const savedUserValidator = {
  validate(event: Partial<EntityActionEvent<SchemaModelObject>>): ValidationResult {
    const object = event?.targetEntity;
    if (!object) return { type: ActionValidationState.DEFERRED };
    if (object.model?.persisted && object.definition.isUserModel) {
      return { type: ActionValidationState.ALLOWED };
    }
    return { type: ActionValidationState.HIDDEN };
  }
};

export class ViewUserEnrollmentAction extends EntityAction<SchemaModelObject> {
  static ID = 'VIEW_USER_ENROLLMENT';

  static get() {
    return ioc.get(ActionStore).getActionByID<ViewUserEnrollmentAction>(this.ID);
  }

  constructor() {
    super({
      id: ViewUserEnrollmentAction.ID,
      name: 'View enrollment',
      icon: 'mobile-screen-button',
      target: DataBrowserEntities.SCHEMA_MODEL_OBJECT,
      validators: [savedUserValidator]
    });
  }

  async fireEvent({ targetEntity }: EntityActionEvent<SchemaModelObject>) {
    const adapter = targetEntity.options.adapter as JourneyAPIAdapter;
    const api = new URL(adapter.credentials.api4Url());
    const accountId = api.pathname.split('/').filter(Boolean).pop();
    const url = new URL(`/databrowser/${accountId}/users/${encodeURIComponent(targetEntity.id)}#/`, api.origin);
    window.open(url.href, '_blank', 'noopener,noreferrer');
  }
}
