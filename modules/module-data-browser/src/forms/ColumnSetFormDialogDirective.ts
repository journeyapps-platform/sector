import { Btn, FormDialogDirective, FormDialogDirectiveOptions, MultiSelectInput } from '@journeyapps/reactor-mod';

import { ColumnSetForm } from './ColumnSetForm';

interface ColumnSetFormDialogOptions extends FormDialogDirectiveOptions<ColumnSetForm> {
  allowSaveAsNew?: boolean;
}

export class ColumnSetFormDialogDirective extends FormDialogDirective<ColumnSetForm> {
  saveAsNew = false;

  constructor(private viewOptions: ColumnSetFormDialogOptions) {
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
