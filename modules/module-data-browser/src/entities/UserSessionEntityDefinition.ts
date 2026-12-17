import {
  EntityDefinition,
  EntityDescriberComponent,
  inject,
  InlineEntityEncoderComponent,
  InlineTreePresenterComponent
} from '@journeyapps/reactor-mod';
import type { V4SessionRequest } from '@ja-platform/sdk-backend-v4';
import { UserSession } from '../core/UserSession';
import { DataBrowserEntities } from '../entities';
import { ConnectionStore } from '../stores/ConnectionStore';

type EncodedSession = V4SessionRequest & { connection_id: string };

export class UserSessionEntityDefinition extends EntityDefinition<UserSession> {
  @inject(ConnectionStore)
  accessor connectionStore: ConnectionStore;

  constructor() {
    super({
      type: DataBrowserEntities.USER_SESSION,
      category: 'DataBrowser',
      label: 'User session',
      icon: 'desktop',
      iconColor: 'mediumpurple'
    });

    this.registerComponent(
      new EntityDescriberComponent<UserSession>({
        label: 'Simple',
        describe: ({ options: { session } }) => ({
          simpleName: session.label || session.device.id || session.id,
          complexName: session.id
        })
      })
    );

    this.registerComponent(
      new InlineEntityEncoderComponent<UserSession, EncodedSession>({
        version: 1,
        encode: (entity) => ({ connection_id: entity.options.connection.id, ...entity.request }),
        decode: async ({ connection_id, ...request }) => {
          const connection = await this.connectionStore.waitForReadyForConnection(connection_id);
          const session = await connection.getSessionsClient().getSession(request);
          return new UserSession({ connection, userId: request.user_id, session });
        }
      })
    );
    this.registerComponent(new InlineTreePresenterComponent<UserSession>());
  }

  matchEntity(value: unknown) {
    return value instanceof UserSession;
  }

  getEntityUID(entity: UserSession) {
    return JSON.stringify([entity.options.connection.id, entity.options.userId, entity.options.session.id]);
  }
}
