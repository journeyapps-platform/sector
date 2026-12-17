import * as React from 'react';
import { WorkspaceModelFactoryEvent } from '@projectstorm/react-workspaces-core';
import {
  SharedModelPanelFactory,
  SharedModelPanelModel,
  SharedModelPanelModelOptions
} from '../_shared/SharedModelPanelFactory';
import { BaseAuditLogsModel, ModelAuditLogsPanelWidget } from './ModelAuditLogsPanelWidget';
import { observable } from 'mobx';
import { Observer } from 'mobx-react';

export const AuditLogsHelpers = {
  toArray: (model: BaseAuditLogsModel) => {
    return {
      start: model.start.toISOString(),
      end: model.end.toISOString()
    };
  },
  fromArray: (model: BaseAuditLogsModel, payload: ReturnType<(typeof AuditLogsHelpers)['toArray']>) => {
    if (payload.start) {
      model.start = new Date(payload.start);
    }
    if (payload.end) {
      model.end = new Date(payload.end);
    }
  },
  construct: (model: BaseAuditLogsModel) => {
    model.end = new Date();
    model.start = new Date(model.end);
    model.start.setDate(model.start.getDate() - 1);
  }
};

export class ModelAuditLogsPanelModel extends SharedModelPanelModel implements BaseAuditLogsModel {
  @observable
  accessor start: Date;

  @observable
  accessor end: Date;

  constructor(options?: SharedModelPanelModelOptions) {
    super(ModelAuditLogsPanelFactory.TYPE, options);
    this.setExpand(true, true);
    AuditLogsHelpers.construct(this);
  }

  toArray() {
    return {
      ...super.toArray(),
      ...AuditLogsHelpers.toArray(this)
    };
  }

  fromArray(payload: ReturnType<this['toArray']>, engine) {
    super.fromArray(payload, engine);
    AuditLogsHelpers.fromArray(this, payload);
  }
}

export class ModelAuditLogsPanelFactory extends SharedModelPanelFactory<ModelAuditLogsPanelModel> {
  static TYPE = 'databrowser/model-audit-logs';

  constructor() {
    super({
      icon: 'cube',
      color: 'mediumpurple',
      name: 'Model audit logs',
      allowManualCreation: false,
      isMultiple: true,
      type: ModelAuditLogsPanelFactory.TYPE,
      category: 'Databrowser'
    });
  }

  _generateModel(): ModelAuditLogsPanelModel {
    return new ModelAuditLogsPanelModel(null);
  }

  generatePanelContent(event: WorkspaceModelFactoryEvent<ModelAuditLogsPanelModel>): React.JSX.Element {
    return (
      <Observer
        render={() => {
          return (
            <ModelAuditLogsPanelWidget
              key={event.model.id}
              panel_model={event.model}
              model={event.model.model}
              connection={event.model.definition?.connection}
            />
          );
        }}
      />
    );
  }
}
