import { EntityDefinition, inject, InlineEntityEncoderComponent } from '@journeyapps/reactor-mod';
import { DataBrowserEntities } from '../entities';
import { ConnectionStore } from '../stores/ConnectionStore';
import { SimpleQueryEncoded } from '../core/query/query-simple/SimpleQuery';
import { SearchQueryEncoded } from '../core/query/SearchQuery';
import { deserializeQuery } from '../core/query/deserializeQuery';
import { AbstractSerializableQuery } from '../core/query/AbstractSerializableQuery';

export class QueryEntityDefinition extends EntityDefinition<AbstractSerializableQuery> {
  @inject(ConnectionStore)
  accessor connectionStore: ConnectionStore;

  constructor() {
    super({
      type: DataBrowserEntities.QUERY,
      category: 'DataBrowser',
      label: 'Query',
      icon: 'search',
      iconColor: 'red'
    });

    this.registerComponent(
      new InlineEntityEncoderComponent<
        AbstractSerializableQuery<SimpleQueryEncoded | SearchQueryEncoded>,
        SimpleQueryEncoded | SearchQueryEncoded
      >({
        version: 1,
        encode: (e) => {
          return e.serialize();
        },
        decode: (entity) => deserializeQuery(this.connectionStore, entity)
      })
    );
  }

  matchEntity(t: any): boolean {
    if (t instanceof AbstractSerializableQuery) {
      return true;
    }
  }

  getEntityUID(t: AbstractSerializableQuery) {
    return t.id;
  }
}
