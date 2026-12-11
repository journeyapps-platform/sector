import {
  EntityActionHandlerComponent,
  EntityCardsPresenterComponent,
  EntityDefinition,
  EntityDescriberComponent,
  inject,
  InlineEntityEncoderComponent,
  InlineTreePresenterComponent,
  SimpleParentEntitySearchEngine
} from '@journeyapps/reactor-mod';
import { OpenColumnSetAction } from '../actions/column-sets/OpenColumnSetAction';
import { ColumnSetEntity } from '../core/query/ColumnSetEntity';
import { SchemaModelDefinition } from '../core/SchemaModelDefinition';
import { DataBrowserEntities } from '../entities';
import { ConnectionStore } from '../stores/ConnectionStore';
import { ColumnSetStore } from '../stores/ColumnSetStore';

interface ColumnSetEncoded {
  connection_id: string;
  model: string;
  id: string;
}

export class ColumnSetEntityDefinition extends EntityDefinition<ColumnSetEntity> {
  @inject(ConnectionStore)
  accessor connectionStore: ConnectionStore;

  @inject(ColumnSetStore)
  accessor viewStore: ColumnSetStore;

  constructor() {
    super({
      type: DataBrowserEntities.QUERY_VIEW,
      category: 'DataBrowser',
      label: 'Column set',
      icon: 'columns',
      iconColor: 'cadetblue'
    });
    this.registerComponent(
      new EntityDescriberComponent<ColumnSetEntity>({
        label: 'Simple',
        describe: (view) => ({ simpleName: view.data.name })
      })
    );
    this.registerComponent(new InlineTreePresenterComponent<ColumnSetEntity>());
    this.registerComponent(new EntityCardsPresenterComponent<ColumnSetEntity>());
    this.registerComponent(
      new InlineEntityEncoderComponent<ColumnSetEntity, ColumnSetEncoded>({
        version: 1,
        encode: (view) => ({ connection_id: view.definition.connection.id, model: view.definition.key, id: view.id }),
        decode: async (data) => {
          const connection = await this.connectionStore.waitForReadyForConnection(data.connection_id);
          const definition = await connection.waitForSchemaModelDefinitionByName(data.model);
          return this.viewStore.getViews(definition).find((view) => view.id === data.id) || null;
        }
      })
    );
    this.registerComponent(
      new SimpleParentEntitySearchEngine<SchemaModelDefinition, ColumnSetEntity>({
        label: 'Simple',
        type: DataBrowserEntities.SCHEMA_MODEL_DEFINITION,
        getEntities: async (event) => this.viewStore.getViews(event.parameters.parent)
      })
    );
    this.registerComponent(new EntityActionHandlerComponent(OpenColumnSetAction.ID));
  }

  matchEntity(entity: any) {
    return entity instanceof ColumnSetEntity;
  }

  getEntityUID(view: ColumnSetEntity) {
    return JSON.stringify([view.definition.connection.id, view.definition.key, view.id]);
  }
}
