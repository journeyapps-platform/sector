import * as React from 'react';
import { ModelPanelWidget } from './ModelPanelWidget';
import { WorkspaceModelFactoryEvent } from '@projectstorm/react-workspaces-core';
import { SharedModelPanelFactory } from '../_shared/SharedModelPanelFactory';
import { ModelPanelModel } from './ModelPanelModel';

export { ModelPanelModel };

export class ModelPanelFactory extends SharedModelPanelFactory<ModelPanelModel> {
  static TYPE = ModelPanelModel.TYPE;

  constructor() {
    super({
      icon: 'cube',
      color: 'mediumpurple',
      name: 'Model',
      allowManualCreation: false,
      isMultiple: true,
      renderTitlebar: true,
      type: ModelPanelFactory.TYPE,
      category: 'Databrowser'
    });
  }

  _generateModel(): ModelPanelModel {
    return new ModelPanelModel(null);
  }

  matchesModel(input: ModelPanelModel, existing: ModelPanelModel) {
    return !!input.model && existing.showsObject(input.model);
  }

  generatePanelContent(event: WorkspaceModelFactoryEvent<ModelPanelModel>): React.JSX.Element {
    return <ModelPanelWidget key={event.model.id} model={event.model} />;
  }
}
