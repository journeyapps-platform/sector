import { SchemaModelDefinition } from '../SchemaModelDefinition';
import { STANDARD_MODEL_FIELD_LABELS } from './StandardModelFields';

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
    return {
      ...STANDARD_MODEL_FIELD_LABELS,
      ...Object.fromEntries(this.definition.getOrderedFieldsAndRelationships().map((field) => [field.key, field.label]))
    };
  }

  isColumnVisible(key: string) {
    if (this.isDefault) {
      return !this.data.columns.includes(key);
    }
    return this.data.columns.includes(key);
  }
}
