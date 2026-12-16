import * as React from 'react';
import { WorkspaceModelFactoryEvent } from '@projectstorm/react-workspaces-core';
import { observable } from 'mobx';
import { AbstractConnection } from '../../core/AbstractConnection';
import { SharedConnectionPanelFactory, SharedConnectionPanelModel } from '../_shared/SharedConnectionPanelFactory';
import { WebhookInvocationPanelWidget } from './WebhookInvocationPanelWidget';

export class WebhookInvocationPanelModel extends SharedConnectionPanelModel {
  @observable accessor webhook_name: string;
  @observable accessor log_id: string;

  constructor(connection?: AbstractConnection, webhookName?: string, logId?: string) {
    super(WebhookInvocationPanelFactory.TYPE, { connection });
    this.setExpand(true, true);
    this.webhook_name = webhookName;
    this.log_id = logId;
  }

  toArray() {
    return {
      ...super.toArray(),
      webhook_name: this.webhook_name,
      log_id: this.log_id
    };
  }

  fromArray(payload: ReturnType<this['toArray']>, engine) {
    super.fromArray(payload, engine);
    this.webhook_name = payload.webhook_name;
    this.log_id = payload.log_id;
  }
}

export class WebhookInvocationPanelFactory extends SharedConnectionPanelFactory<WebhookInvocationPanelModel> {
  static TYPE = 'databrowser/webhook-invocation';

  constructor() {
    super({
      icon: 'globe',
      color: 'mediumpurple',
      name: 'Webhook invocation',
      allowManualCreation: false,
      isMultiple: true,
      type: WebhookInvocationPanelFactory.TYPE,
      category: 'Databrowser',
      padding: true
    });
  }

  _generateModel(): WebhookInvocationPanelModel {
    return new WebhookInvocationPanelModel();
  }

  protected getConnection(model: WebhookInvocationPanelModel): AbstractConnection | null {
    return model.connection || null;
  }

  generatePanelContent(event: WorkspaceModelFactoryEvent<WebhookInvocationPanelModel>): React.JSX.Element {
    return <WebhookInvocationPanelWidget model={event.model} />;
  }
}
