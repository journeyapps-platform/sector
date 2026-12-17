import { UserSessionState, type V4UserSession } from '@ja-platform/sdk-backend-v4';
import type { AbstractConnection } from './AbstractConnection';

export interface UserSessionOptions {
  connection: AbstractConnection;
  userId: string;
  session: V4UserSession;
}

export class UserSession {
  constructor(readonly options: UserSessionOptions) {}

  get request() {
    return { user_id: this.options.userId, session_id: this.options.session.id };
  }

  get canLock() {
    return this.options.session.state === UserSessionState.ENROLLED;
  }

  get canWipe() {
    return this.options.session.state !== UserSessionState.RESET;
  }
}
