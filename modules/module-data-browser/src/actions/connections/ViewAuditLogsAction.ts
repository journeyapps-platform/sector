import { ActionStore, EntityAction, EntityActionEvent, inject, ioc, WorkspaceStore } from '@journeyapps/reactor-mod';
import { AbstractConnection } from '../../core/AbstractConnection';
import { DataBrowserEntities } from '../../entities';
import { AuditLogsPanelModel } from '../../panels/audit-logs/AuditLogsPanelFactory';

export class ViewAuditLogsAction extends EntityAction<AbstractConnection> {
  static ID = 'VIEW_AUDIT_LOGS';

  @inject(WorkspaceStore)
  accessor workspaceStore: WorkspaceStore;

  constructor() {
    super({
      id: ViewAuditLogsAction.ID,
      name: 'View audit logs',
      icon: 'eye',
      target: DataBrowserEntities.CONNECTION
    });
  }

  async fireEvent(event: EntityActionEvent<AbstractConnection>): Promise<any> {
    this.workspaceStore.addModel(new AuditLogsPanelModel(event.targetEntity));
  }

  static get() {
    return ioc.get(ActionStore).getActionByID<ViewAuditLogsAction>(ViewAuditLogsAction.ID);
  }
}
