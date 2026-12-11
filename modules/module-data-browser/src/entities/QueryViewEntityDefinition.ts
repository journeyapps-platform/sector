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
import { OpenQueryViewAction } from '../actions/query-views/OpenQueryViewAction';
import { QueryViewEntity } from '../core/query/QueryViewEntity';
import { SchemaModelDefinition } from '../core/SchemaModelDefinition';
import { DataBrowserEntities } from '../entities';
import { ConnectionStore } from '../stores/ConnectionStore';
import { QueryViewStore } from '../stores/QueryViewStore';

interface QueryViewEncoded {
  connection_id: string;
  model: string;
  id: string;
}

export class QueryViewEntityDefinition extends EntityDefinition<QueryViewEntity> {
  @inject(ConnectionStore)
  accessor connectionStore: ConnectionStore;

  @inject(QueryViewStore)
  accessor viewStore: QueryViewStore;

  constructor() {
    super({
      type: DataBrowserEntities.QUERY_VIEW,
      category: 'DataBrowser',
      label: 'Column set',
      icon: 'columns',
      iconColor: 'cadetblue'
    });
    this.registerComponent(
      new EntityDescriberComponent<QueryViewEntity>({
        label: 'Simple',
        describe: (view) => ({ simpleName: view.data.name })
      })
    );
    this.registerComponent(new InlineTreePresenterComponent<QueryViewEntity>());
    this.registerComponent(new EntityCardsPresenterComponent<QueryViewEntity>());
    this.registerComponent(
      new InlineEntityEncoderComponent<QueryViewEntity, QueryViewEncoded>({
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
      new SimpleParentEntitySearchEngine<SchemaModelDefinition, QueryViewEntity>({
        label: 'Simple',
        type: DataBrowserEntities.SCHEMA_MODEL_DEFINITION,
        getEntities: async (event) => this.viewStore.getViews(event.parameters.parent)
      })
    );
    this.registerComponent(new EntityActionHandlerComponent(OpenQueryViewAction.ID));
  }

  matchEntity(entity: any) {
    return entity instanceof QueryViewEntity;
  }

  getEntityUID(view: QueryViewEntity) {
    return JSON.stringify([view.definition.connection.id, view.definition.key, view.id]);
  }
}
