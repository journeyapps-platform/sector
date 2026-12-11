import { ActionStore, DialogStore2, EntityAction, EntityActionEvent, inject, ioc } from '@journeyapps/reactor-mod';
import { QueryViewEntity } from '../../core/query/QueryViewEntity';
import { DataBrowserEntities } from '../../entities';
import { QueryViewForm } from '../../forms/QueryViewForm';
import { QueryViewFormDialogDirective } from '../../forms/QueryViewFormDialogDirective';
import { QueryViewStore } from '../../stores/QueryViewStore';

interface EditQueryViewEvent extends EntityActionEvent<QueryViewEntity> {
  onSelected?: (view: QueryViewEntity) => void;
}

export class EditQueryViewAction extends EntityAction<QueryViewEntity, EditQueryViewEvent> {
  static ID = 'EDIT_QUERY_VIEW';

  static get() {
    return ioc.get(ActionStore).getActionByID<EditQueryViewAction>(EditQueryViewAction.ID);
  }

  @inject(QueryViewStore)
  accessor viewStore: QueryViewStore;

  constructor() {
    super({
      id: EditQueryViewAction.ID,
      name: 'Edit column set',
      icon: 'columns',
      target: DataBrowserEntities.QUERY_VIEW
    });
  }

  async fireEvent(event: EditQueryViewEvent) {
    const getViews = () => this.viewStore.getViews(event.targetEntity.definition);
    const current = getViews().find((view) => view.id === event.targetEntity.id);
    if (!current) {
      return;
    }
    const form = new QueryViewForm({ getViews, view: current });
    const result = await ioc.get(DialogStore2).showDialog(
      new QueryViewFormDialogDirective({
        title: `Edit column set · ${current.data.name}`,
        allowSaveAsNew: true,
        form
      })
    );
    if (!result) {
      return;
    }
    const { columns, name } = form.value();
    if (result.saveAsNew) {
      const newName = await this.dialogStore.showInputDialog({
        title: 'Save as new column set',
        validator: (value) => QueryViewForm.isNameAvailable(value, getViews()),
        validationMessage: 'Enter a unique column set name for this model.'
      });
      if (!newName) {
        return;
      }
      const copy = await this.viewStore.saveColumns(current, columns, newName);
      event.onSelected?.(copy);
      return;
    }
    const view = await this.viewStore.updateView(current, columns, name);
    event.onSelected?.(view);
  }
}
