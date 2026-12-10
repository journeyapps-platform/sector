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
import { SchemaModelObject } from '../../core/SchemaModelObject';
import { ModelPanelModel } from '../../panels/model/ModelPanelModel';
import { ObjectEditorBehavior, ObjectEditorBehaviorPreference } from '../../preferences/ObjectEditorBehaviorPreference';

interface EditObjectEvent extends EntityActionEvent<SchemaModelObject> {
  sourcePanel?: ReactorPanelModel;
}

export class EditSchemaModelAction extends EntityAction<SchemaModelObject, EditObjectEvent> {
  static ID = 'EDIT_SCHEMA_MODEL';

  @inject(WorkspaceStore)
  accessor workspaceStore: WorkspaceStore;

  constructor() {
    super({
      id: EditSchemaModelAction.ID,
      name: 'Edit object',
      icon: 'edit',
      target: DataBrowserEntities.SCHEMA_MODEL_OBJECT
    });
  }

  async fireEvent({ targetEntity: object, sourcePanel }: EditObjectEvent) {
    const panel = new ModelPanelModel({ definition: object.definition, model: object });
    panel.openTab(
      this.workspaceStore,
      sourcePanel,
      ObjectEditorBehaviorPreference.getValue() === ObjectEditorBehavior.REUSE_EDITOR
    );
  }

  static get() {
    return ioc.get(ActionStore).getActionByID<EditSchemaModelAction>(EditSchemaModelAction.ID);
  }
}
