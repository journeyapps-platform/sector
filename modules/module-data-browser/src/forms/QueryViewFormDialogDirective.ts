import { Btn, FormDialogDirective, FormDialogDirectiveOptions, MultiSelectInput } from '@journeyapps/reactor-mod';

import { QueryViewForm } from './QueryViewForm';

interface QueryViewFormDialogOptions extends FormDialogDirectiveOptions<QueryViewForm> {
  allowSaveAsNew?: boolean;
}

export class QueryViewFormDialogDirective extends FormDialogDirective<QueryViewForm> {
  saveAsNew = false;

  constructor(private viewOptions: QueryViewFormDialogOptions) {
    super(viewOptions);
  }

  getButtons(): Btn[] {
    const [cancel, save] = super.getButtons();
    const columns = this.form.getInput<MultiSelectInput>('columns');
    const buttons: Btn[] = [
      { label: 'Show all', action: () => columns.setValue(Object.keys(columns.options.options)) },
      { label: 'Hide all', action: () => columns.setValue([]) }
    ];
    if (this.viewOptions.allowSaveAsNew) {
      buttons.push({
        label: 'Save as new column set…',
        disabled: !this.valid,
        action: () => {
          this.saveAsNew = true;
          this.dispose(false);
        }
      });
    }
    return [...buttons, cancel, { ...save, submitButton: true }];
  }
}
