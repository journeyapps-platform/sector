import { EnrollmentLinkStatus, type V4EnrollmentLink } from '@ja-platform/sdk-backend-v4';
import type { AbstractConnection } from './AbstractConnection';

export interface EnrollmentLinkOptions {
  connection: AbstractConnection;
  userId: string;
  link: V4EnrollmentLink;
}

export class EnrollmentLink {
  constructor(readonly options: EnrollmentLinkOptions) {}

  get request() {
    return { user_id: this.options.userId, id: this.options.link.id };
  }

  get canRevoke() {
    const { status } = this.options.link;
    // Consumed links can still be used to retry a recent enrollment.
    return status === EnrollmentLinkStatus.ACTIVE || status === EnrollmentLinkStatus.CONSUMED;
  }
}
