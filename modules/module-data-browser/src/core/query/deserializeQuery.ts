import { ConnectionStore } from '../../stores/ConnectionStore';
import { QueryType } from './AbstractQuery';
import { SimpleQuery, SimpleQueryEncoded } from './query-simple/SimpleQuery';
import { SearchQuery, SearchQueryEncoded } from './SearchQuery';

export async function deserializeQuery(store: ConnectionStore, data: SimpleQueryEncoded | SearchQueryEncoded) {
  if (data.type === QueryType.SEARCH) {
    const query = new SearchQuery();
    await query.deserialize(store, data);
    return query;
  }
  if (data.type === QueryType.SIMPLE) {
    const query = new SimpleQuery();
    await query.deserialize(store, data);
    return query;
  }
  return null;
}
