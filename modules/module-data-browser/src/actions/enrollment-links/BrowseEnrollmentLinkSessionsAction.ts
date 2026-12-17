import { EntityAction, EntityActionEvent, inject, WorkspaceStore } from '@journeyapps/reactor-mod';
import { EnrollmentLink } from '../../core/EnrollmentLink';
import { DataBrowserEntities } from '../../entities';
import { UserSessionsPanelModel } from '../../panels/user-sessions/UserSessionsPanelFactory';

export class BrowseEnrollmentLinkSessionsAction extends EntityAction<EnrollmentLink> {
  @inject(WorkspaceStore)
  accessor workspaceStore: WorkspaceStore;

  constructor() {
    super({
      id: 'BROWSE_ENROLLMENT_LINK_SESSIONS',
      name: 'View linked sessions',
      icon: 'desktop',
      target: DataBrowserEntities.ENROLLMENT_LINK
    });
  }

  async fireEvent({ targetEntity }: EntityActionEvent<EnrollmentLink>) {
    const { connection, userId } = targetEntity.options;
    const definition = connection.getSchemaModelDefinitionByName(connection.userModelName);
    const model = await definition?.resolve(userId);
    if (!model) {
      throw new Error('Could not load the user for this enrollment link.');
    }

    this.workspaceStore.addModel(new UserSessionsPanelModel({ definition, model, enrollmentLink: targetEntity }));
  }
}
