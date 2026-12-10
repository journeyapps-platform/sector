import { ioc, PrefsStore, SetSetting } from '@journeyapps/reactor-mod';
import { DataBrowserSettingsCategory } from './DataBrowserSettingsCategory';

export enum ObjectEditorBehavior {
  OPEN_IN_TABS = 'open-in-tabs',
  REUSE_EDITOR = 'reuse-editor'
}

export class ObjectEditorBehaviorPreference extends SetSetting {
  static KEY = 'databrowser/object-editor/behavior';

  static getValue(): ObjectEditorBehavior {
    return ioc.get(PrefsStore).getPreference<ObjectEditorBehaviorPreference>(this.KEY).value as ObjectEditorBehavior;
  }

  constructor() {
    super({
      key: ObjectEditorBehaviorPreference.KEY,
      category: DataBrowserSettingsCategory.DATA_BROWSER,
      name: 'Object editor behavior',
      description: 'Open each object in a tab or replace the first open object editor.',
      value: ObjectEditorBehavior.OPEN_IN_TABS,
      options: [
        { key: ObjectEditorBehavior.OPEN_IN_TABS, label: 'Open in tabs' },
        { key: ObjectEditorBehavior.REUSE_EDITOR, label: 'Reuse editor' }
      ]
    });
  }
}
