import * as React from 'react';
import { observable } from 'mobx';
import type { V4CreateEnrollmentLinkResponse } from '@ja-platform/sdk-backend-v4';
import { Btn, CardWidget, FormDialogDirective, IconWidget, styled } from '@journeyapps/reactor-mod';
import { EnrollmentLinkForm } from './EnrollmentLinkForm';
import type { AbstractConnection } from '../../core/AbstractConnection';

interface CreateEnrollmentLinkDialogOptions {
  connection: AbstractConnection;
  userId: string;
}

export class CreateEnrollmentLinkDialog extends FormDialogDirective<EnrollmentLinkForm> {
  link: V4CreateEnrollmentLinkResponse;
  @observable private accessor message = '';

  constructor(private context: CreateEnrollmentLinkDialogOptions) {
    super({ title: 'Create enrollment link', form: new EnrollmentLinkForm() });
    this.form.registerListener({
      valueChanged: () => {
        this.message = '';
      }
    });
  }

  private async create() {
    if (this.loading || this.link || !this.form.isValid()) {
      return;
    }
    this.loading = true;
    this.message = '';
    try {
      this.link = await this.context.connection
        .getSessionsClient()
        .createEnrollmentLink(this.form.request(this.context.userId));
      this.dispose(false);
    } catch {
      this.message =
        'Could not confirm creation. Check your permissions and IP entries, then refresh the list before retrying.';
    } finally {
      this.loading = false;
    }
  }

  getButtons(): Btn[] {
    return [
      { label: 'Cancel', disabled: this.loading, action: () => this.dispose() },
      {
        label: 'Create link',
        icon: 'plus',
        submitButton: true,
        disabled: this.loading || !this.valid,
        action: () => this.create()
      }
    ];
  }

  generateContent() {
    return (
      <Fields>
        <div>User ID: {this.context.userId}</div>
        {super.generateContent()}
        {this.form.hasUnlimitedReuse && (
          <CardWidget
            title={
              <WarningTitle role="alert">
                <IconWidget icon="triangle-exclamation" /> Warning
              </WarningTitle>
            }
            subHeading="This link never expires and has no enrollment limit. Anyone with a copy who meets the restrictions can reuse it until you revoke it."
            sections={[]}
          />
        )}
        {this.message && <div role="alert">{this.message}</div>}
      </Fields>
    );
  }
}

const WarningTitle = styled.strong`
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 4px;
  color: orange;
`;

const Fields = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: min(800px, 80vw);

  overflow-wrap: anywhere;
  color: ${(p) => p.theme.text.primary};
  font-size: 13px;
`;
