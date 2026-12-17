import type { V4CreateEnrollmentLinkRequest } from '@ja-platform/sdk-backend-v4';
import {
  ArrayInput,
  BooleanInput,
  ColumnsFormModel,
  ColumnsFormModelRenderMode,
  FormModel,
  TextInput
} from '@journeyapps/reactor-mod';

interface EnrollmentLinkFormValue {
  label: string;
  advanced: boolean;
  minutes: string;
  never: boolean;
  limit: string;
  unlimited: boolean;
  bind: boolean;
  ips: string[];
}

function positiveInteger(value: string) {
  const number = Number(value);
  return (Number.isSafeInteger(number) && number > 0) || 'Enter a positive whole number.';
}

export class EnrollmentLinkForm extends ColumnsFormModel<EnrollmentLinkFormValue> {
  private basic = new FormModel();
  private advanced = new BooleanInput({
    name: 'advanced',
    label: 'Advanced features',
    value: false,
    renderWithLabel: true
  });

  constructor() {
    super({ mode: ColumnsFormModelRenderMode.DIVISIONS, columnWidths: [210, 245, 250], columnSpacing: 16 });

    this.basic.addInput(new TextInput({ name: 'label', label: 'Label (optional)', placeholder: 'Warehouse tablets' }));
    this.basic.addInput(this.advanced);
    for (const input of this.basic.inputs) this.addInput(input);

    const minutes = new TextInput({
      name: 'minutes',
      label: 'Expires in minutes',
      value: '5',
      required: true,
      validator: (value) => {
        const valid = positiveInteger(value);
        if (valid !== true) {
          return valid;
        }
        return Number.isFinite(new Date(Date.now() + Number(value) * 60000).getTime()) || 'Enter a shorter duration.';
      }
    });
    const never = new BooleanInput({ name: 'never', label: 'No expiry', value: false, renderWithLabel: true });

    const limit = new TextInput({
      name: 'limit',
      label: 'Maximum enrollments',
      value: '1',
      required: true,
      validator: positiveInteger
    });
    const unlimited = new BooleanInput({
      name: 'unlimited',
      label: 'Unlimited enrollments',
      value: false,
      renderWithLabel: true
    });
    this.addInput(never, 1);
    this.addInput(minutes, 1);
    this.addInput(unlimited, 1);
    this.addInput(limit, 1);
    this.addInput(
      new BooleanInput({ name: 'bind', label: 'Bind to the first device', renderWithLabel: true, value: false }),
      1
    );

    this.addInput(
      new ArrayInput<string>({
        name: 'ips',
        label: 'Allowed IPs or CIDR blocks',
        desc: 'Leave the list empty to allow all networks.',
        generate: () => new TextInput({ placeholder: '192.0.2.1 or 2001:db8::/32', required: true })
      }),
      2
    );
    const updateVisibility = () => {
      for (const [input, column] of this.columns) {
        if (column === 0) {
          continue;
        }
        let visible = this.advanced.value;
        if (input === minutes && never.value) {
          visible = false;
        }
        if (input === limit && unlimited.value) {
          visible = false;
        }
        input.update({ visible });
      }
    };
    for (const toggle of [this.advanced, never, unlimited]) toggle.registerListener({ valueChanged: updateVisibility });
    updateVisibility();
  }

  get hasUnlimitedReuse() {
    return (
      this.advanced.control.value &&
      this.getInput<BooleanInput>('never').control.value &&
      this.getInput<BooleanInput>('unlimited').control.value
    );
  }

  override render() {
    if (!this.advanced.control.value) {
      return this.basic.render();
    }
    return super.render();
  }

  request(userId: string) {
    const { label, advanced, ips, minutes, never, limit, unlimited, bind } = this.value();
    const request: V4CreateEnrollmentLinkRequest = { user_id: userId };
    if (label?.trim()) {
      request.label = label.trim();
    }
    if (!advanced) {
      return request;
    }
    // Leave the default lifetime to the server so it starts at creation.
    if (never) {
      request.expires_at = null;
    } else if (Number(minutes) !== 5) {
      request.expires_at = new Date(Date.now() + Number(minutes) * 60000);
    }
    if (unlimited) {
      request.max_enrollments = null;
    } else if (Number(limit) !== 1) {
      request.max_enrollments = Number(limit);
    }
    if (bind) {
      request.bind_to_device = true;
    }
    if (ips.length) {
      request.allowed_ips = ips.map((ip) => ip.trim());
    }
    return request;
  }
}
