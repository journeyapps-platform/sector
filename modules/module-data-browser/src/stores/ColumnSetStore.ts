import { AbstractPersistedStore, LocalStorageSerializer } from '@journeyapps/reactor-mod';
import { action, observable } from 'mobx';
import { v4 } from 'uuid';
import { SchemaModelDefinition } from '../core/SchemaModelDefinition';
import { ColumnSetData, ColumnSetEntity } from '../core/query/ColumnSetEntity';

interface StoredColumnSet extends ColumnSetData {
  connection_id: string;
  model: string;
}

interface ColumnSetStoreSerialized {
  views: StoredColumnSet[];
}

export class ColumnSetStore extends AbstractPersistedStore<ColumnSetStoreSerialized> {
  @observable
  protected accessor views: StoredColumnSet[] = [];

  constructor() {
    super({
      name: 'QUERY_VIEW_STORE',
      serializer: new LocalStorageSerializer({ key: 'QUERY_VIEW_STORE' })
    });
  }

  protected serialize() {
    return { views: this.views };
  }

  protected async deserialize(data: ColumnSetStoreSerialized) {
    this.views = data?.views || [];
  }

  getViews(definition: SchemaModelDefinition): ColumnSetEntity[] {
    const saved = this.views.filter(
      (view) => view.connection_id === definition.connection.id && view.model === definition.key
    );
    const defaultView = saved.find((view) => view.id === ColumnSetEntity.DEFAULT_ID) || {
      id: ColumnSetEntity.DEFAULT_ID,
      name: 'Default',
      columns: []
    };
    return [defaultView, ...saved.filter((view) => view !== defaultView)].map(
      (data) => new ColumnSetEntity(definition, data)
    );
  }

  async saveColumns(view: ColumnSetEntity, visible: string[], newName?: string): Promise<ColumnSetEntity> {
    if (newName !== undefined) {
      return this.writeView(view, visible, v4(), newName);
    }
    return this.updateView(view, visible);
  }

  async updateView(view: ColumnSetEntity, visible: string[], name = view.data.name): Promise<ColumnSetEntity> {
    if (view.isDefault && name !== 'Default') {
      throw new Error('The Default column set cannot be renamed.');
    }
    return this.writeView(view, visible, view.id, name);
  }

  @action
  private async writeView(view: ColumnSetEntity, visible: string[], id: string, requestedName: string) {
    const definition = view.definition;
    const name = requestedName.trim();
    let columns = visible;
    if (id === ColumnSetEntity.DEFAULT_ID) {
      columns = Object.keys(view.getColumnOptions()).filter((key) => !visible.includes(key));
    }
    const record = { id, name, columns, connection_id: definition.connection.id, model: definition.key };
    const index = this.views.findIndex(
      (other) => other.id === id && other.connection_id === record.connection_id && other.model === record.model
    );
    if (index < 0) {
      if (id === view.id && !view.isDefault) {
        throw new Error('This column set has been deleted.');
      }
      this.views.push(record);
    } else {
      this.views[index] = record;
    }
    await this.save();
    return new ColumnSetEntity(definition, record);
  }

  @action
  async removeView(view: ColumnSetEntity) {
    if (view.isDefault) {
      return;
    }
    this.views = this.views.filter((other) => other.id !== view.id);
    await this.save();
  }
}
