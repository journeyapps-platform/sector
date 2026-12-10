import { ioc, PrefsStore, SetSetting } from '@journeyapps/reactor-mod';
import { DataBrowserSettingsCategory } from './DataBrowserSettingsCategory';

export enum SchemaColumnNaming {
  LABEL = 'label',
  NAME = 'name'
}

export class SchemaColumnNamingPreference extends SetSetting {
  static KEY = 'databrowser/schema/column-naming';

  constructor() {
    super({
      key: SchemaColumnNamingPreference.KEY,
      name: 'Column labels',
      description: 'Use display labels or schema names in table headings and the visible columns list.',
      category: DataBrowserSettingsCategory.DATA_BROWSER,
      value: SchemaColumnNaming.LABEL,
      options: [
        { key: SchemaColumnNaming.LABEL, label: 'Label' },
        { key: SchemaColumnNaming.NAME, label: 'Schema name' }
      ]
    });
  }

  static get(): SchemaColumnNamingPreference {
    return ioc.get(PrefsStore).getPreference<SchemaColumnNamingPreference>(this.KEY);
  }

  static getValue(): SchemaColumnNaming {
    return this.get().value as SchemaColumnNaming;
  }
}
