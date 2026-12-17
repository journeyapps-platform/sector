import {
  EntityDefinition,
  EntityDescriberComponent,
  inject,
  InlineEntityEncoderComponent,
  InlineTreePresenterComponent,
  ioc,
  NotificationStore,
  NotificationType,
  SimpleParentEntitySearchEngine
} from '@journeyapps/reactor-mod';
import { EnrollmentLinkStatus } from '@ja-platform/sdk-backend-v4';
import * as _ from 'lodash';
import type { SchemaModelObject } from '../core/SchemaModelObject';
import { EnrollmentLink } from '../core/EnrollmentLink';
import { formatEnrollmentLinkToken } from '../core/formatEnrollmentLinkToken';
import { DataBrowserEntities } from '../entities';
import { ConnectionStore } from '../stores/ConnectionStore';

type EncodedLink = {
  connection_id: string;
  user_id: string;
  id: string;
};

export class EnrollmentLinkEntityDefinition extends EntityDefinition<EnrollmentLink> {
  @inject(ConnectionStore)
  accessor connectionStore: ConnectionStore;

  constructor() {
    super({
      type: DataBrowserEntities.ENROLLMENT_LINK,
      category: 'DataBrowser',
      label: 'Enrollment link',
      icon: 'mobile-screen-button',
      iconColor: 'mediumpurple'
    });

    this.registerComponent(
      new EntityDescriberComponent<EnrollmentLink>({
        label: 'Simple',
        describe: ({ options: { link } }) => {
          const name = link.label?.trim() || formatEnrollmentLinkToken(link.token_suffix) || 'Unlabeled link';
          if (link.status === EnrollmentLinkStatus.ACTIVE) {
            return { simpleName: name };
          }
          return { simpleName: `${name} (${_.upperFirst(link.status)})` };
        }
      })
    );

    this.registerComponent(
      new SimpleParentEntitySearchEngine<SchemaModelObject, EnrollmentLink>({
        label: 'Enrollment link',
        type: DataBrowserEntities.SCHEMA_MODEL_OBJECT,
        getEntities: async ({ parameters: { parent } }) => {
          if (!parent?.id || !parent.definition.isUserModel) {
            return [];
          }
          const { connection } = parent.definition;
          try {
            const { objects } = await connection.getSessionsClient().listEnrollmentLinks({
              user_id: parent.id,
              status: EnrollmentLinkStatus.ACTIVE
            });
            return objects.map((link) => new EnrollmentLink({ connection, userId: parent.id, link }));
          } catch {
            ioc.get(NotificationStore).showNotification({
              type: NotificationType.ERROR,
              title: 'Could not load enrollment links',
              description: 'Check your enrollment link read access.'
            });
            return [];
          }
        }
      })
    );

    this.registerComponent(
      new InlineEntityEncoderComponent<EnrollmentLink, EncodedLink>({
        version: 1,
        encode: ({ options: { connection, userId, link } }) => ({
          connection_id: connection.id,
          user_id: userId,
          id: link.id.toHexString()
        }),
        decode: async ({ connection_id, user_id, id }) => {
          const connection = await this.connectionStore.waitForReadyForConnection(connection_id);
          const { objects } = await connection.getSessionsClient().listEnrollmentLinks({ user_id, status: 'all' });
          const link = objects.find((candidate) => candidate.id.toHexString() === id);
          if (!link) {
            return undefined;
          }
          return new EnrollmentLink({ connection, userId: user_id, link });
        }
      })
    );
    this.registerComponent(new InlineTreePresenterComponent<EnrollmentLink>());
  }

  matchEntity(value: unknown) {
    return value instanceof EnrollmentLink;
  }

  getEntityUID(entity: EnrollmentLink) {
    return JSON.stringify([entity.options.connection.id, entity.options.userId, entity.options.link.id.toHexString()]);
  }
}
