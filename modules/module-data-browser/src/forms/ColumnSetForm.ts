import { FormModel, MultiSelectInput, TextInput } from '@journeyapps/reactor-mod';
import { ColumnSetEntity } from '../core/query/ColumnSetEntity';

interface ColumnSetFormOptions {
  getViews: () => ColumnSetEntity[];
  view?: ColumnSetEntity;
}

export class ColumnSetForm extends FormModel<{ name?: string; columns: string[] }> {
  static isNameAvailable(value: string, views: ColumnSetEntity[], current?: ColumnSetEntity): boolean {
    const name = value?.trim().toLowerCase();
    return !!name && !views.some((other) => other.id !== current?.id && other.data.name.toLowerCase() === name);
  }

  constructor({ getViews, view }: ColumnSetFormOptions) {
    super();
    if (!view?.isDefault) {
      this.addInput(
        new TextInput({
          name: 'name',
          label: 'Column set name',
          value: view?.data.name ?? '',
          required: true,
          validator: (value) => {
            if (!ColumnSetForm.isNameAvailable(value, getViews(), view)) {
              return 'Choose a unique column set name for this model.';
            }
            return true;
          }
        })
      );
    }

    const columnSource = view ?? getViews()[0];
    const columns = columnSource.getColumnOptions();
    this.addInput(
      new MultiSelectInput({
        name: 'columns',
        label: 'Visible columns',
        options: columns,
        value: Object.keys(columns).filter((key) => columnSource.isColumnVisible(key)),
        required: true
      })
    );
  }
}
