import { ActionStore, DialogStore2, EntityAction, EntityActionEvent, inject, ioc } from '@journeyapps/reactor-mod';
import { ColumnSetEntity } from '../../core/query/ColumnSetEntity';
import { DataBrowserEntities } from '../../entities';
import { ColumnSetForm } from '../../forms/ColumnSetForm';
import { ColumnSetFormDialogDirective } from '../../forms/ColumnSetFormDialogDirective';
import { ColumnSetStore } from '../../stores/ColumnSetStore';

interface EditColumnSetEvent extends EntityActionEvent<ColumnSetEntity> {
  onSelected?: (view: ColumnSetEntity) => void;
}

export class EditColumnSetAction extends EntityAction<ColumnSetEntity, EditColumnSetEvent> {
  static ID = 'EDIT_QUERY_VIEW';

  static get() {
    return ioc.get(ActionStore).getActionByID<EditColumnSetAction>(EditColumnSetAction.ID);
  }

  @inject(ColumnSetStore)
  accessor viewStore: ColumnSetStore;

  constructor() {
    super({
      id: EditColumnSetAction.ID,
      name: 'Edit column set',
      icon: 'columns',
      target: DataBrowserEntities.QUERY_VIEW
    });
  }

  async fireEvent(event: EditColumnSetEvent) {
    const getViews = () => this.viewStore.getViews(event.targetEntity.definition);
    const current = getViews().find((view) => view.id === event.targetEntity.id);
    if (!current) {
      return;
    }
    const form = new ColumnSetForm({ getViews, view: current });
    const result = await ioc.get(DialogStore2).showDialog(
      new ColumnSetFormDialogDirective({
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
        validator: (value) => ColumnSetForm.isNameAvailable(value, getViews()),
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
