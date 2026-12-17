import * as React from 'react';
import { WorkspaceModelFactoryEvent } from '@projectstorm/react-workspaces-core';
import { AbstractConnection } from '../../core/AbstractConnection';
import { SharedConnectionPanelFactory, SharedConnectionPanelModel } from '../_shared/SharedConnectionPanelFactory';
import { AuditLogsPanelWidget } from './AuditLogsPanelWidget';
import { action, observable } from 'mobx';
import { Observer } from 'mobx-react';
import type { V4AuditEventListRequest } from '@ja-platform/sdk-backend-v4';
import type { SharedModelPanelModelOptions } from '../_shared/SharedModelPanelFactory';
import { AuditGrouping } from './groupAuditEvents';

export type AuditFilters = Partial<
  Pick<V4AuditEventListRequest, 'model' | 'object_id' | 'actor_type' | 'actor_name' | 'event_key'>
>;

export class AuditLogsPanelModel extends SharedConnectionPanelModel {
  @observable accessor start: Date;
  @observable accessor end: Date;
  @observable accessor filters: AuditFilters;
  @observable accessor grouping = AuditGrouping.NONE;

  constructor(connection?: AbstractConnection, filters: AuditFilters = {}) {
    super(AuditLogsPanelFactory.TYPE, { connection });
    this.setExpand(true, true);
    this.filters = filters;
    this.end = new Date();
    this.start = new Date(this.end);
    this.start.setDate(this.start.getDate() - 1);
  }

  @action
  decodeEntities(entities: ReturnType<this['encodeEntities']> & Partial<SharedModelPanelModelOptions>) {
    // Older object tabs saved the definition and object as entities.
    if (entities.definition && entities.model?.model?.id) {
      this.filters = { model: entities.definition.key, object_id: entities.model.model.id };
      this.connection = entities.definition.connection;
      return;
    }
    super.decodeEntities(entities);
  }

  @action
  setFilter<K extends keyof AuditFilters>(key: K, value?: AuditFilters[K]) {
    if (this.filters[key] === value) {
      return;
    }
    const filters = { ...this.filters };
    if (value) {
      filters[key] = value;
    } else {
      delete filters[key];
    }
    this.filters = filters;
  }

  toArray() {
    return {
      ...super.toArray(),
      start: this.start.toISOString(),
      end: this.end.toISOString(),
      filters: { ...this.filters },
      grouping: this.grouping
    };
  }

  fromArray(payload: ReturnType<this['toArray']>, engine) {
    super.fromArray(payload, engine);
    if (payload.start) {
      this.start = new Date(payload.start);
    }
    if (payload.end) {
      this.end = new Date(payload.end);
    }
    this.filters = payload.filters ?? {};
    this.grouping = payload.grouping ?? AuditGrouping.NONE;
  }
}

export class AuditLogsPanelFactory extends SharedConnectionPanelFactory<AuditLogsPanelModel> {
  static TYPE = 'databrowser/audit-logs';

  constructor(type = AuditLogsPanelFactory.TYPE) {
    super({
      icon: 'cube',
      color: 'mediumpurple',
      name: 'Audit logs',
      allowManualCreation: false,
      isMultiple: true,
      type,
      category: 'Databrowser'
    });
  }

  _generateModel(): AuditLogsPanelModel {
    return new AuditLogsPanelModel();
  }

  protected getConnection(model: AuditLogsPanelModel): AbstractConnection | null {
    return model.connection || null;
  }

  getSimpleName(model: AuditLogsPanelModel) {
    const scope = model.filters.object_id || model.filters.model;
    if (scope) {
      return `Audit logs: ${scope}`;
    }
    return super.getSimpleName(model);
  }

  generatePanelContent(event: WorkspaceModelFactoryEvent<AuditLogsPanelModel>): React.JSX.Element {
    return (
      <Observer
        render={() => {
          return (
            <AuditLogsPanelWidget key={event.model.id} panel_model={event.model} connection={event.model?.connection} />
          );
        }}
      />
    );
  }
}
