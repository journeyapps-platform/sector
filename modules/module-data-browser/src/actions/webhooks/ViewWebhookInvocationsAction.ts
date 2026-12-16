import { ActionStore, EntityAction, EntityActionEvent, inject, ioc, WorkspaceStore } from '@journeyapps/reactor-mod';
import { WebhookModel } from '../../core/WebhookModel';
import { DataBrowserEntities } from '../../entities';
import { WebhookInvocationsPanelModel } from '../../panels/webhook-invocations/WebhookInvocationsPanelFactory';

export class ViewWebhookInvocationsAction extends EntityAction<WebhookModel> {
  static ID = 'VIEW_WEBHOOK_INVOCATIONS';

  @inject(WorkspaceStore)
  accessor workspaceStore: WorkspaceStore;

  constructor() {
    super({
      id: ViewWebhookInvocationsAction.ID,
      name: 'View webhook invocations',
      icon: 'eye',
      target: DataBrowserEntities.WEBHOOK_MODEL
    });
  }

  async fireEvent(event: EntityActionEvent<WebhookModel>): Promise<any> {
    this.workspaceStore.addModel(new WebhookInvocationsPanelModel(event.targetEntity));
  }

  static get() {
    return ioc.get(ActionStore).getActionByID<ViewWebhookInvocationsAction>(ViewWebhookInvocationsAction.ID);
  }
}
