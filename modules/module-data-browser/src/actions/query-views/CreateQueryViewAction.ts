import { DialogStore2, EntityAction, EntityActionEvent, inject } from '@journeyapps/reactor-mod';
import { SchemaModelDefinition } from '../../core/SchemaModelDefinition';
import { DataBrowserEntities } from '../../entities';
import { QueryViewForm } from '../../forms/QueryViewForm';
import { QueryViewFormDialogDirective } from '../../forms/QueryViewFormDialogDirective';
import { QueryViewStore } from '../../stores/QueryViewStore';

export class CreateQueryViewAction extends EntityAction<SchemaModelDefinition> {
  static ID = 'CREATE_QUERY_VIEW';

  @inject(QueryViewStore)
  accessor viewStore: QueryViewStore;

  @inject(DialogStore2)
  accessor formDialogs: DialogStore2;

  constructor() {
    super({
      id: CreateQueryViewAction.ID,
      name: 'Create column set',
      icon: 'plus',
      target: DataBrowserEntities.SCHEMA_MODEL_DEFINITION,
      category: { entityType: DataBrowserEntities.QUERY_VIEW }
    });
  }

  async fireEvent({ targetEntity }: EntityActionEvent<SchemaModelDefinition>) {
    const getViews = () => this.viewStore.getViews(targetEntity);
    const form = new QueryViewForm({ getViews });
    await this.formDialogs.showDialog(
      new QueryViewFormDialogDirective({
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
