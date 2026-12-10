import { BooleanSetting, PrefsStore, SetSetting, ioc } from '@journeyapps/reactor-mod';
import { DataBrowserSettingsCategory } from './DataBrowserSettingsCategory';

export enum QueryControlPreferences {
  SHOW_SORT_CONTROLS = 'databrowser/query-controls/show-sort-controls',
  SHOW_FILTER_CONTROLS = 'databrowser/query-controls/show-filter-controls',
  FILTER_NULL_FIELDS_IN_RELATIONSHIP_PEEK = 'databrowser/query-controls/filter-null-fields-in-relationship-peek',
  SHOW_ID_VALUE_IN_ID_COLUMN = 'databrowser/query-controls/show-id-value-in-id-column',
  TABLE_CONTROLS_POSITION = 'databrowser/query-controls/table-controls-position'
}

export enum TableControlsPositionValue {
  TOP = 'top',
  BOTTOM = 'bottom',
  BOTH = 'both'
}

export class TableControlsPositionPreference extends SetSetting {
  static KEY = QueryControlPreferences.TABLE_CONTROLS_POSITION;

  constructor() {
    super({
      key: TableControlsPositionPreference.KEY,
      name: 'Table controls position',
      description: 'Place pagination and query controls above the results, below them, or in both places.',
      category: DataBrowserSettingsCategory.DATA_BROWSER,
      value: TableControlsPositionValue.BOTH,
      options: [
        {
          key: TableControlsPositionValue.TOP,
          label: 'Top'
        },
        {
          key: TableControlsPositionValue.BOTTOM,
          label: 'Bottom'
        },
        {
          key: TableControlsPositionValue.BOTH,
          label: 'Both'
        }
      ]
    });
  }

  static getValue(): TableControlsPositionValue {
    return ioc.get(PrefsStore).getPreference<TableControlsPositionPreference>(TableControlsPositionPreference.KEY)
      .value as TableControlsPositionValue;
  }
}

export const registerQueryControlPreferences = (prefsStore: PrefsStore) => {
  prefsStore.registerPreference(
    new BooleanSetting({
      key: QueryControlPreferences.SHOW_SORT_CONTROLS,
      checked: true,
      name: 'Show sort controls',
      description: 'Show the toolbar controls for adding, reversing, and removing sort fields.',
      category: DataBrowserSettingsCategory.DATA_BROWSER
    })
  );
  prefsStore.registerPreference(
    new BooleanSetting({
      key: QueryControlPreferences.SHOW_FILTER_CONTROLS,
      checked: true,
      name: 'Show filter controls',
      description: 'Show the toolbar controls for adding, editing, and removing query filters.',
      category: DataBrowserSettingsCategory.DATA_BROWSER
    })
  );
  prefsStore.registerPreference(
    new BooleanSetting({
      key: QueryControlPreferences.FILTER_NULL_FIELDS_IN_RELATIONSHIP_PEEK,
      checked: true,
      name: 'Hide null fields in relationship previews',
      description: 'Skip fields with no value when you peek at a related object.',
      category: DataBrowserSettingsCategory.DATA_BROWSER
    })
  );
  prefsStore.registerPreference(
    new BooleanSetting({
      key: QueryControlPreferences.SHOW_ID_VALUE_IN_ID_COLUMN,
      checked: true,
      name: 'Show object IDs',
      description: 'Display the ID beside its copy button in the ID column.',
      category: DataBrowserSettingsCategory.DATA_BROWSER
    })
  );
  prefsStore.registerPreference(new TableControlsPositionPreference());
};
