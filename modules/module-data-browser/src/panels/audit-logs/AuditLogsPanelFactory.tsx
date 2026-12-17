import * as React from 'react';
import { WorkspaceModelFactoryEvent } from '@projectstorm/react-workspaces-core';
import { AbstractConnection } from '../../core/AbstractConnection';
import { SharedConnectionPanelFactory, SharedConnectionPanelModel } from '../_shared/SharedConnectionPanelFactory';
import { BaseAuditLogsModel, ModelAuditLogsPanelWidget } from './ModelAuditLogsPanelWidget';
import { observable } from 'mobx';
import { Observer } from 'mobx-react';
import { AuditLogsHelpers } from './ModelAuditLogsPanelFactory';

export class AuditLogsPanelModel extends SharedConnectionPanelModel implements BaseAuditLogsModel {
  @observable
  accessor start: Date;

  @observable
  accessor end: Date;

  constructor(connection?: AbstractConnection) {
    super(AuditLogsPanelFactory.TYPE, { connection });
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

export class AuditLogsPanelFactory extends SharedConnectionPanelFactory<AuditLogsPanelModel> {
  static TYPE = 'databrowser/audit-logs';

  constructor() {
    super({
      icon: 'cube',
      color: 'mediumpurple',
      name: 'Audit logs',
      allowManualCreation: false,
      isMultiple: true,
      type: AuditLogsPanelFactory.TYPE,
      category: 'Databrowser'
    });
  }

  _generateModel(): AuditLogsPanelModel {
    return new AuditLogsPanelModel();
  }

  protected getConnection(model: AuditLogsPanelModel): AbstractConnection | null {
    return model.connection || null;
  }

  generatePanelContent(event: WorkspaceModelFactoryEvent<AuditLogsPanelModel>): React.JSX.Element {
    return (
      <Observer
        render={() => {
          return (
            <ModelAuditLogsPanelWidget
              key={event.model.id}
              panel_model={event.model}
              connection={event.model?.connection}
            />
          );
        }}
      />
    );
  }
}
