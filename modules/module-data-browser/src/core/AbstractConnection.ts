import { Database, ObjectType } from '@journeyapps/db';
import { Schema } from '@journeyapps/parser-schema';
import { AbstractConnectionFactory } from './AbstractConnectionFactory';
import { SchemaModelDefinition } from './SchemaModelDefinition';
import { v4 } from 'uuid';
import { BaseObserver } from '@journeyapps/common-utils';
import { Collection, LifecycleCollection } from '@journeyapps/reactor-lib-data-layer';
import { when } from 'mobx';
import { computed, observable } from 'mobx';
import { EntityAction, EntityDescription } from '@journeyapps/reactor-mod';
import { createWebNetworkClient, RequestHeaders } from '@journeyapps/common-sdk';
import { ObjectId } from 'bson';
import { WebhookModel } from './WebhookModel';
import {
  AuditEventsClient,
  DataApiClient,
  SessionsClient,
  WebhooksClient,
  V4Index,
  V4Indexes
} from '@ja-platform/sdk-backend-v4';
import { SchemaModelObject } from './SchemaModelObject';
import { getDefaultConnectionColor } from './connection-colors';
import { SchemaModelOrderValue, SchemaModelOrderingPreference } from '../preferences/SchemaOrderingPreferences';
import * as _ from 'lodash';

export interface AbstractConnectionSerialized {
  factory: string;
  id: string;
  payload: any;
  color?: string;
}

export interface AbstractConnectionListener {
  removed: () => any;
  sessionsChanged: (userId: string) => void;
}

export enum ConnectionOnlineState {
  OFFLINE = 'offline',
  LOADING = 'loading',
  ONLINE = 'online'
}

export abstract class AbstractConnection extends BaseObserver<AbstractConnectionListener> {
  id: string;
  @observable accessor color: string;
  @observable accessor onlineState: ConnectionOnlineState;
  @observable accessor userModelName: string | null = null;

  schema_models_collection: Collection<ObjectType>;
  schema_models: LifecycleCollection<ObjectType, SchemaModelDefinition>;
  private fetch_indexes_promise: Promise<V4Indexes['models']>;
  private initialize_online_promise: Promise<void>;

  constructor(public factory: AbstractConnectionFactory) {
    super();
    this.id = v4();
    this.color = getDefaultConnectionColor(this.id);
    this.onlineState = ConnectionOnlineState.OFFLINE;
    this.schema_models_collection = new Collection();
    this.schema_models = new LifecycleCollection({
      collection: this.schema_models_collection,
      generateModel: (o) => {
        let model = new SchemaModelDefinition({
          definition: o,
          connection: this
        });

        model.init();
        return model;
      },
      getKeyForSerialized: (o) => {
        return o.name;
      }
    });
  }

  protected abstract getClientOptions(): { endpoint: string; account_id: string; headers: RequestHeaders };

  private createClientOptions() {
    const { endpoint, account_id, headers } = this.getClientOptions();
    return { endpoint, account_id: new ObjectId(account_id), client: createWebNetworkClient({ headers }) };
  }

  getDataApiClient() {
    return new DataApiClient(this.createClientOptions());
  }

  notifySessionsChanged(userId: string) {
    this.iterateListeners((listener) => listener.sessionsChanged?.(userId));
  }

  getSessionsClient() {
    return new SessionsClient(this.createClientOptions());
  }

  getWebhooksClient() {
    return new WebhooksClient(this.createClientOptions());
  }

  getAuditEventsClient() {
    return new AuditEventsClient(this.createClientOptions());
  }

  // Connections that require elevation supply the action until access is granted.
  get elevationAction(): EntityAction<AbstractConnection> | null {
    return null;
  }

  readonly webhooks = new Collection<WebhookModel>();

  async loadWebhooks() {
    if (this.elevationAction) {
      await when(() => !this.elevationAction);
    }
    await this.webhooks.load(async () => {
      const data = await this.getWebhooksClient().listWebhooks();
      // Keep only the identifiers needed for navigation, never the webhook secret.
      return [...data.system_hooks, ...data.user_hooks, ...data.legacy_hooks].map(
        (hook) => new WebhookModel(this, hook.event_name, hook.object_type)
      );
    });
  }

  async getIndexes() {
    if (!this.fetch_indexes_promise) {
      this.fetch_indexes_promise = this.getDataApiClient()
        .getIndexes()
        .then((res) => res.models)
        .finally(() => {
          this.fetch_indexes_promise = null;
        });
    }
    return this.fetch_indexes_promise;
  }

  async batchSave(models: SchemaModelObject[]) {
    if (models.length === 0) {
      return;
    }
    const database = await this.getConnection();
    let batch = new database.Batch();
    for (let model of models) {
      await model.applyPatches();
      batch.save(model.model);
    }
    await batch.execute();
    for (let model of models) {
      await model.reload();
      model.clearEdits();
    }
  }

  async batchDelete(models: SchemaModelObject[]) {
    if (models.length === 0) {
      return;
    }
    const database = await this.getConnection();
    let batch = new database.Batch();
    for (let model of models) {
      if (!model?.model?.persisted) {
        continue;
      }
      batch.destroy(model.model);
    }
    await batch.execute();
    for (let model of models) {
      if (!model?.model?.persisted) {
        continue;
      }
      model.definition.cache.delete(model.id);
    }
  }

  getSchemaModelDefinitionByName(name: string) {
    return this.schema_models.items.find((i) => i.definition.name === name);
  }

  @computed get isOnline() {
    return this.onlineState === ConnectionOnlineState.ONLINE;
  }

  @computed get isLoadingOnline() {
    return this.onlineState === ConnectionOnlineState.LOADING;
  }

  async waitForSchemaModelDefinitionByName(name: string) {
    await this.ensureOnline();
    await when(() => !!this.getSchemaModelDefinitionByName(name));
    return this.getSchemaModelDefinitionByName(name);
  }

  abstract getConnection(): Promise<Database>;

  protected async getSchema(): Promise<Schema> {
    const connection = await this.getConnection();
    return connection.schema;
  }

  protected getOrderedSchemaObjects(schema: Schema): ObjectType[] {
    const objects = Object.keys(schema.objects).map((key) => schema.objects[key]);
    if (SchemaModelOrderingPreference.getValue() === SchemaModelOrderValue.ALPHABETICAL) {
      return _.sortBy(objects, (object) => (object.label || object.name || '').toLowerCase());
    }
    return objects;
  }

  async reload() {
    await this.schema_models_collection.load(async () => {
      const [schema, userModelName] = await Promise.all([
        this.getSchema(),
        this.getDataApiClient()
          .getSchema()
          .then((metadata) => metadata.app_user ?? null)
          .catch(() => null)
      ]);
      this.userModelName = userModelName;
      return this.getOrderedSchemaObjects(schema);
    });
  }

  async init() {}

  protected async connectOnline() {
    await this.reload();
  }

  async ensureOnline() {
    if (this.isOnline) {
      return;
    }
    if (!this.initialize_online_promise) {
      this.initialize_online_promise = this.initializeOnline();
    }
    await this.initialize_online_promise;
  }

  private async initializeOnline() {
    this.onlineState = ConnectionOnlineState.LOADING;
    try {
      await this.connectOnline();
      this.onlineState = ConnectionOnlineState.ONLINE;
    } finally {
      if (this.onlineState === ConnectionOnlineState.LOADING) {
        this.onlineState = ConnectionOnlineState.OFFLINE;
      }
      this.initialize_online_promise = null;
    }
  }

  protected async getSchemaModelDefinitions() {
    const schema = await this.getSchema();
    return this.getOrderedSchemaObjects(schema).map((o) => {
      return new SchemaModelDefinition({
        definition: o,
        connection: this
      });
    });
  }

  remove() {
    this.iterateListeners((cb) => cb.removed?.());
  }

  serialize(): AbstractConnectionSerialized {
    return {
      id: this.id,
      factory: this.factory.options.key,
      payload: this._serialize(),
      color: this.color
    };
  }

  get name(): EntityDescription {
    return {
      simpleName: this.id
    };
  }

  abstract _serialize(): any;

  abstract _deSerialize(data: ReturnType<this['_serialize']>): Promise<any>;
}
