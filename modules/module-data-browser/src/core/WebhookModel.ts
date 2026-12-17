import type { AbstractConnection } from './AbstractConnection';

export class WebhookModel {
  constructor(
    readonly connection: AbstractConnection,
    readonly name: string,
    readonly objectType: string
  ) {}
}
