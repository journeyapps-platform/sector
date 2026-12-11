import { SchemaModelDefinition } from '../SchemaModelDefinition';

export interface ColumnSetData {
  id: string;
  name: string;
  columns: string[];
}

export class ColumnSetEntity {
  static DEFAULT_ID = 'default';

  constructor(
    readonly definition: SchemaModelDefinition,
    readonly data: ColumnSetData
  ) {}

  get id() {
    return this.data.id;
  }

  get isDefault() {
    return this.id === ColumnSetEntity.DEFAULT_ID;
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
