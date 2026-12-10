import {
  ActionStore,
  EntityAction,
  EntityActionEvent,
  inject,
  ioc,
  ReactorPanelModel,
  WorkspaceStore
} from '@journeyapps/reactor-mod';
import { DataBrowserEntities } from '../../entities';
import { SchemaModelDefinition } from '../../core/SchemaModelDefinition';
import { ModelPanelModel } from '../../panels/model/ModelPanelFactory';

interface CreateObjectEvent extends EntityActionEvent<SchemaModelDefinition> {
  sourcePanel?: ReactorPanelModel;
}

export class CreateModelAction extends EntityAction<SchemaModelDefinition, CreateObjectEvent> {
  static ID = 'CREATE_SCHEMA_MODEL';

  @inject(WorkspaceStore)
  accessor workspaceStore: WorkspaceStore;

  constructor() {
    super({
      id: CreateModelAction.ID,
      name: 'Create object',
      icon: 'plus',
      target: DataBrowserEntities.SCHEMA_MODEL_DEFINITION
    });
  }

  async fireEvent({ targetEntity: definition, sourcePanel }: CreateObjectEvent) {
    const panel = new ModelPanelModel({ definition, model: await definition.generateNewModelObject() });
    panel.openTab(this.workspaceStore, sourcePanel);
  }

  static get() {
    return ioc.get(ActionStore).getActionByID<CreateModelAction>(CreateModelAction.ID);
  }
}
