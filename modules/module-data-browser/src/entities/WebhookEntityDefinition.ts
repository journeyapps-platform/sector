import {
  EntityDefinition,
  EntityDescriberComponent,
  inject,
  InlineEntityEncoderComponent,
  InlineTreePresenterComponent,
  SimpleParentEntitySearchEngine
} from '@journeyapps/reactor-mod';
import { ConnectionStore } from '../stores/ConnectionStore';
import { WebhookModel } from '../core/WebhookModel';
import { AbstractConnection } from '../core/AbstractConnection';
import { DataBrowserEntities } from '../entities';

export interface WebhookModelEncoded {
  connection_id: string;
  name: string;
}

export class WebhookEntityDefinition extends EntityDefinition<WebhookModel> {
  @inject(ConnectionStore)
  accessor connectionStore: ConnectionStore;

  constructor() {
    super({
      type: DataBrowserEntities.WEBHOOK_MODEL,
      category: 'DataBrowser',
      label: 'Webhook',
      icon: 'globe',
      iconColor: 'cyan'
    });

    this.registerComponent(
      new EntityDescriberComponent<WebhookModel>({
        label: 'Simple',
        describe: (entity: WebhookModel) => {
          return {
            simpleName: entity.name,
            complexName: entity.objectType
          };
        }
      })
    );

    this.registerComponent(
      new SimpleParentEntitySearchEngine<AbstractConnection, WebhookModel>({
        label: 'Label',
        type: DataBrowserEntities.CONNECTION,
        filterResultsWithMatcher: true,
        getEntities: async (event) => event.parameters.parent.webhooks.items
      })
    );

    this.registerComponent(
      new InlineEntityEncoderComponent<WebhookModel, WebhookModelEncoded>({
        version: 1,
        encode: (e) => {
          return {
            connection_id: e.connection.id,
            name: e.name
          };
        },
        decode: async (entity) => {
          const connection = await this.connectionStore.waitForReadyForConnection(entity.connection_id);
          await connection.loadWebhooks();
          return connection.webhooks.items.find((hook) => hook.name === entity.name);
        }
      })
    );

    this.registerComponent(new InlineTreePresenterComponent<WebhookModel>());
  }

  matchEntity(t: any): boolean {
    return t instanceof WebhookModel;
  }

  getEntityUID(t: WebhookModel) {
    return t.connection.id + '/' + t.name;
  }
}
