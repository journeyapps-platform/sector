import { EntityAction, EntityActionEvent, inject, WorkspaceStore } from '@journeyapps/reactor-mod';
import { DataBrowserEntities } from '../../entities';
import { SchemaModelDefinition } from '../../core/SchemaModelDefinition';
import { AuditLogsPanelModel } from '../../panels/audit-logs/AuditLogsPanelFactory';

export class ViewSchemaAuditLogsAction extends EntityAction<SchemaModelDefinition> {
  @inject(WorkspaceStore)
  accessor workspaceStore: WorkspaceStore;

  constructor() {
    super({
      id: 'VIEW_SCHEMA_AUDIT_LOGS',
      name: 'View model audit logs',
      icon: 'eye',
      target: DataBrowserEntities.SCHEMA_MODEL_DEFINITION
    });
  }

  async fireEvent({ targetEntity }: EntityActionEvent<SchemaModelDefinition>) {
    this.workspaceStore.addModel(new AuditLogsPanelModel(targetEntity.connection, { model: targetEntity.key }));
  }
}
