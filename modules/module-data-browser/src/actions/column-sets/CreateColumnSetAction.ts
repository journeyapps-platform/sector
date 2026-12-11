import { DialogStore2, EntityAction, EntityActionEvent, inject } from '@journeyapps/reactor-mod';
import { SchemaModelDefinition } from '../../core/SchemaModelDefinition';
import { DataBrowserEntities } from '../../entities';
import { ColumnSetForm } from '../../forms/ColumnSetForm';
import { ColumnSetFormDialogDirective } from '../../forms/ColumnSetFormDialogDirective';
import { ColumnSetStore } from '../../stores/ColumnSetStore';

export class CreateColumnSetAction extends EntityAction<SchemaModelDefinition> {
  static ID = 'CREATE_QUERY_VIEW';

  @inject(ColumnSetStore)
  accessor viewStore: ColumnSetStore;

  @inject(DialogStore2)
  accessor formDialogs: DialogStore2;

  constructor() {
    super({
      id: CreateColumnSetAction.ID,
      name: 'Create column set',
      icon: 'plus',
      target: DataBrowserEntities.SCHEMA_MODEL_DEFINITION,
      category: { entityType: DataBrowserEntities.QUERY_VIEW }
    });
  }

  async fireEvent({ targetEntity }: EntityActionEvent<SchemaModelDefinition>) {
    const getViews = () => this.viewStore.getViews(targetEntity);
    const form = new ColumnSetForm({ getViews });
    await this.formDialogs.showDialog(
      new ColumnSetFormDialogDirective({
        title: 'Create column set',
        form,
        handler: async () => {
          const { name, columns } = form.value();
          await this.viewStore.saveColumns(getViews()[0], columns, name);
        }
      })
    );
  }
}
