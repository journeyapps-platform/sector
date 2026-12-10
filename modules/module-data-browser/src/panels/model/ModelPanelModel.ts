import { WorkspaceHint, WorkspaceStore } from '@journeyapps/reactor-mod';
import { WorkspaceCollectionModel } from '@projectstorm/react-workspaces-core';
import { SchemaModelObject } from '../../core/SchemaModelObject';
import { SharedModelPanelModel, SharedModelPanelModelOptions } from '../_shared/SharedModelPanelFactory';

export class ModelPanelModel extends SharedModelPanelModel {
  static TYPE = 'databrowser/model';

  constructor(options?: SharedModelPanelModelOptions) {
    super(ModelPanelModel.TYPE, options);
  }

  openTab(store: WorkspaceStore, source = store.activatedModel, replace = false) {
    if (replace && !store.getActiveWorkspace()?.immutable) {
      const editors = store
        .flatten(store.getRoot())
        .filter((panel): panel is ModelPanelModel => panel instanceof ModelPanelModel);
      const [first] = editors;
      if (
        first?.parent instanceof WorkspaceCollectionModel &&
        !editors.some((editor) => editor.showsObject(this.model))
      ) {
        first.parent.replaceModel(first, this);
        store.activateModel(this);
        return;
      }
    }
    const panels = source ? [source, this] : [this];
    store.addModels(panels, { hint: WorkspaceHint.COUPLED });
  }

  showsObject(object: SchemaModelObject) {
    return (
      this.model === object ||
      (!!object.id &&
        this.model?.id === object.id &&
        this.definition?.key === object.definition.key &&
        this.definition.connection.id === object.definition.connection.id)
    );
  }
}
