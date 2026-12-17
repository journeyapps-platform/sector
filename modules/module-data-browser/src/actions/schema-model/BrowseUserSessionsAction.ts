import { ActionStore, EntityAction, EntityActionEvent, inject, ioc, WorkspaceStore } from '@journeyapps/reactor-mod';
import { SchemaModelObject } from '../../core/SchemaModelObject';
import { DataBrowserEntities } from '../../entities';
import { UserSessionsPanelModel } from '../../panels/user-sessions/UserSessionsPanelFactory';
import { savedUserValidator } from './ViewUserEnrollmentAction';

export class BrowseUserSessionsAction extends EntityAction<SchemaModelObject> {
  static ID = 'BROWSE_USER_SESSIONS';

  static get() {
    return ioc.get(ActionStore).getActionByID<BrowseUserSessionsAction>(this.ID);
  }

  @inject(WorkspaceStore)
  accessor workspaceStore: WorkspaceStore;

  constructor() {
    super({
      id: BrowseUserSessionsAction.ID,
      name: 'Browse sessions',
      icon: 'desktop',
      target: DataBrowserEntities.SCHEMA_MODEL_OBJECT,
      validators: [savedUserValidator]
    });
  }

  async fireEvent({ targetEntity }: EntityActionEvent<SchemaModelObject>) {
    this.workspaceStore.addModel(
      new UserSessionsPanelModel({ definition: targetEntity.definition, model: targetEntity })
    );
  }
}
