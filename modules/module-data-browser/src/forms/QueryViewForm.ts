import { FormModel, MultiSelectInput, TextInput } from '@journeyapps/reactor-mod';
import { QueryViewEntity } from '../core/query/QueryViewEntity';

interface QueryViewFormOptions {
  getViews: () => QueryViewEntity[];
  view?: QueryViewEntity;
}

export class QueryViewForm extends FormModel<{ name?: string; columns: string[] }> {
  static isNameAvailable(value: string, views: QueryViewEntity[], current?: QueryViewEntity): boolean {
    const name = value?.trim().toLowerCase();
    return !!name && !views.some((other) => other.id !== current?.id && other.data.name.toLowerCase() === name);
  }

  constructor({ getViews, view }: QueryViewFormOptions) {
    super();
    if (!view?.isDefault) {
      this.addInput(
        new TextInput({
          name: 'name',
          label: 'Column set name',
          value: view?.data.name ?? '',
          required: true,
          validator: (value) => {
            if (!QueryViewForm.isNameAvailable(value, getViews(), view)) {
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
