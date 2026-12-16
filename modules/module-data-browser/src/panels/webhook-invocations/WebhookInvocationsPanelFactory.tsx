import * as React from 'react';
import { WorkspaceModelFactoryEvent } from '@projectstorm/react-workspaces-core';
import { observable } from 'mobx';
import { AbstractConnection } from '../../core/AbstractConnection';
import { SharedConnectionPanelFactory, SharedConnectionPanelModel } from '../_shared/SharedConnectionPanelFactory';
import { WebhookInvocationsPanelWidget } from './WebhookInvocationsPanelWidget';
import { WebhookModel } from '../../core/WebhookModel';

export class WebhookInvocationsPanelModel extends SharedConnectionPanelModel {
  @observable accessor webhook_name: string;
  @observable accessor start: Date;
  @observable accessor end: Date;

  constructor(webhook?: WebhookModel) {
    super(WebhookInvocationsPanelFactory.TYPE, { connection: webhook?.connection });
    this.setExpand(true, true);
    this.webhook_name = webhook?.name;
    this.end = new Date();
    this.start = new Date(this.end);
    this.start.setFullYear(this.start.getFullYear() - 1);
  }

  toArray() {
    return {
      ...super.toArray(),
      webhook_name: this.webhook_name
    };
  }

  fromArray(payload: ReturnType<this['toArray']>, engine) {
    super.fromArray(payload, engine);
    this.webhook_name = payload.webhook_name;
  }
}

export class WebhookInvocationsPanelFactory extends SharedConnectionPanelFactory<WebhookInvocationsPanelModel> {
  static TYPE = 'databrowser/webhook-invocations';

  constructor() {
    super({
      icon: 'globe',
      color: 'mediumpurple',
      name: 'Webhook invocations',
      allowManualCreation: false,
      isMultiple: true,
      type: WebhookInvocationsPanelFactory.TYPE,
      category: 'Databrowser'
    });
  }

  _generateModel(): WebhookInvocationsPanelModel {
    return new WebhookInvocationsPanelModel();
  }

  protected getConnection(model: WebhookInvocationsPanelModel): AbstractConnection | null {
    return model.connection || null;
  }

  generatePanelContent(event: WorkspaceModelFactoryEvent<WebhookInvocationsPanelModel>): React.JSX.Element {
    return <WebhookInvocationsPanelWidget model={event.model} />;
  }
}
