import { SchemaModelDefinition } from '../SchemaModelDefinition';

export interface QueryViewData {
  id: string;
  name: string;
  columns: string[];
}

export class QueryViewEntity {
  static DEFAULT_ID = 'default';

  constructor(
    readonly definition: SchemaModelDefinition,
    readonly data: QueryViewData
  ) {}

  get id() {
    return this.data.id;
  }

  get isDefault() {
    return this.id === QueryViewEntity.DEFAULT_ID;
  }

  getColumnOptions(): Record<string, string> {
    return this.definition.getTableColumnOptions();
  }

  isColumnVisible(key: string) {
    if (this.isDefault) {
      return !this.data.columns.includes(key);
    }
    return this.data.columns.includes(key);
  }
}
