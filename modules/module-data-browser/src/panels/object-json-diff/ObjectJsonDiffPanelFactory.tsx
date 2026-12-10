import * as React from 'react';
import { ReactorPanelFactory } from '@journeyapps/reactor-mod';
import { WorkspaceModelFactoryEvent } from '@projectstorm/react-workspaces-core';
import { ObjectJsonDiffPanelModel } from './ObjectJsonDiffPanelModel';
import { ObjectJsonDiffPanelWidget } from './ObjectJsonDiffPanelWidget';

export class ObjectJsonDiffPanelFactory extends ReactorPanelFactory<ObjectJsonDiffPanelModel> {
  constructor() {
    super({
      type: ObjectJsonDiffPanelModel.TYPE,
      name: 'Compare JSON',
      icon: 'code-compare',
      category: 'Databrowser',
      allowManualCreation: false,
      renderTitlebar: true,
      isMultiple: true
    });
  }

  _generateModel() {
    return new ObjectJsonDiffPanelModel();
  }

  generatePanelContent({ model }: WorkspaceModelFactoryEvent<ObjectJsonDiffPanelModel>) {
    return <ObjectJsonDiffPanelWidget model={model} />;
  }
}
