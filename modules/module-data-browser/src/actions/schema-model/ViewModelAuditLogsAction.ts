import {
  ActionStore,
  ActionValidationState,
  EntityAction,
  EntityActionEvent,
  inject,
  ioc,
  WorkspaceStore
} from '@journeyapps/reactor-mod';
import { SchemaModelObject } from '../../core/SchemaModelObject';
import { DataBrowserEntities } from '../../entities';
import { ModelAuditLogsPanelModel } from '../../panels/audit-logs/ModelAuditLogsPanelFactory';

export class ViewModelAuditLogsAction extends EntityAction<SchemaModelObject> {
  static ID = 'VIEW_SCHEMA_MODEL_AUDIT_LOGS';

  @inject(WorkspaceStore)
  accessor workspaceStore: WorkspaceStore;

  constructor() {
    super({
      id: ViewModelAuditLogsAction.ID,
      name: 'View object audit logs',
      icon: 'eye',
      target: DataBrowserEntities.SCHEMA_MODEL_OBJECT,
      validators: [
        {
          validate: ({ targetEntity }: Partial<EntityActionEvent<SchemaModelObject>>) => {
            if (!targetEntity) return { type: ActionValidationState.DEFERRED };
            if (!targetEntity.model?.persisted) return { type: ActionValidationState.HIDDEN };
            return { type: ActionValidationState.ALLOWED };
          }
        }
      ]
    });
  }

  async fireEvent(event: EntityActionEvent<SchemaModelObject>): Promise<any> {
    this.workspaceStore.addModel(
      new ModelAuditLogsPanelModel({
        definition: event.targetEntity.definition,
        model: event.targetEntity
      })
    );
  }

  static get() {
    return ioc.get(ActionStore).getActionByID<ViewModelAuditLogsAction>(ViewModelAuditLogsAction.ID);
  }
}
