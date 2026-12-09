import { ConnectionStore } from '../../stores/ConnectionStore';
import { AbstractQuery, QueryType } from './AbstractQuery';
import { SchemaModelDefinition } from '../SchemaModelDefinition';

export interface AbstractQueryEncoded<T extends QueryType = QueryType> {
  type: T;
  connection_id: string;
  definition: string;
}

export abstract class AbstractSerializableQuery<
  T extends AbstractQueryEncoded = AbstractQueryEncoded
> extends AbstractQuery<T['type']> {
  abstract get definition(): SchemaModelDefinition;

  serialize(): T {
    return {
      type: this.type,
      connection_id: this.connection.id
    } as T;
  }

  async deserialize(connectionStore: ConnectionStore, data: T) {
    this.connection = await connectionStore.waitForReadyForConnection(data.connection_id);
  }
}
