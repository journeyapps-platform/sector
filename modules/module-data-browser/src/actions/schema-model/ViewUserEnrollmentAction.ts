import {
  ActionStore,
  ActionValidationState,
  EntityAction,
  EntityActionEvent,
  inject,
  ioc,
  WorkspaceStore,
  ValidationResult
} from '@journeyapps/reactor-mod';
import { EnrollmentLinksPanelModel } from '../../panels/enrollment-links/EnrollmentLinksPanelFactory';
import { SchemaModelObject } from '../../core/SchemaModelObject';
import { DataBrowserEntities } from '../../entities';

export const savedUserValidator = {
  validate(event: Partial<EntityActionEvent<SchemaModelObject>>): ValidationResult {
    const object = event?.targetEntity;
    if (!object) {
      return { type: ActionValidationState.DEFERRED };
    }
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

  @inject(WorkspaceStore)
  accessor workspaceStore: WorkspaceStore;

  constructor() {
    super({
      id: ViewUserEnrollmentAction.ID,
      name: 'Browse enrollment links',
      icon: 'mobile-screen-button',
      target: DataBrowserEntities.SCHEMA_MODEL_OBJECT,
      validators: [savedUserValidator]
    });
  }

  async fireEvent({ targetEntity }: EntityActionEvent<SchemaModelObject>) {
    this.workspaceStore.addModel(
      new EnrollmentLinksPanelModel({ definition: targetEntity.definition, model: targetEntity })
    );
  }
}
