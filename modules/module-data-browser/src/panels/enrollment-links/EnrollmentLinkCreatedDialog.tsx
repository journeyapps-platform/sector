import * as React from 'react';
import type { V4CreateEnrollmentLinkResponse } from '@ja-platform/sdk-backend-v4';
import {
  AbstractDialogDirective,
  Btn,
  Input,
  InputContainerWidget,
  ioc,
  NotificationStore,
  NotificationType,
  styled
} from '@journeyapps/reactor-mod';

export class EnrollmentLinkCreatedDialog extends AbstractDialogDirective {
  constructor(private readonly link: V4CreateEnrollmentLinkResponse) {
    super({ title: 'Enrollment link created' });
  }

  private async copy(key: 'url' | 'token') {
    const notifications = ioc.get(NotificationStore);
    const label = key === 'url' ? 'link' : 'token';
    try {
      await navigator.clipboard.writeText(this.link[key]);
    } catch {
      notifications.showNotification({
        type: NotificationType.ERROR,
        title: `Could not copy enrollment ${label}`,
        description: 'Select and copy the value manually.'
      });
      return;
    }
    notifications.showNotification({
      type: NotificationType.SUCCESS,
      title: `Enrollment ${label} copied`,
      description: this.link.label || 'Copied to clipboard.'
    });
  }

  getButtons(): Btn[] {
    return [
      { label: 'Copy link', icon: 'copy', action: () => this.copy('url') },
      { label: 'Copy token', icon: 'copy', action: () => this.copy('token') },
      { label: 'Done', submitButton: true, action: () => this.dispose(false) }
    ];
  }

  generateContent() {
    return (
      <Fields>
        <strong>Copy the link or token now. You won’t be able to view them again.</strong>
        <InputContainerWidget label="Enrollment link">
          <Input readOnly value={this.link.url} onFocus={(e) => e.target.select()} />
        </InputContainerWidget>
        <InputContainerWidget label="Token">
          <Input readOnly value={this.link.token} onFocus={(e) => e.target.select()} />
        </InputContainerWidget>
      </Fields>
    );
  }
}

const Fields = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: min(480px, 80vw);

  overflow-wrap: anywhere;
  color: ${(p) => p.theme.text.primary};
  font-size: 13px;
`;
