import * as React from 'react';
import { WorkspaceModelFactoryEvent } from '@projectstorm/react-workspaces-core';
import {
  SharedModelPanelFactory,
  SharedModelPanelModel,
  SharedModelPanelModelOptions
} from '../_shared/SharedModelPanelFactory';
import { EnrollmentLinksPanelWidget } from './EnrollmentLinksPanelWidget';

export class EnrollmentLinksPanelModel extends SharedModelPanelModel {
  constructor(options?: SharedModelPanelModelOptions) {
    super(EnrollmentLinksPanelFactory.TYPE, options);
    this.setExpand(true, true);
  }
}

export class EnrollmentLinksPanelFactory extends SharedModelPanelFactory<EnrollmentLinksPanelModel> {
  static TYPE = 'databrowser/enrollment-links';

  constructor() {
    super({
      icon: 'mobile-screen-button',
      color: 'mediumpurple',
      name: 'Enrollment links',
      allowManualCreation: false,
      isMultiple: true,
      type: EnrollmentLinksPanelFactory.TYPE,
      category: 'Databrowser'
    });
  }

  _generateModel() {
    return new EnrollmentLinksPanelModel();
  }

  getSimpleName(panel: EnrollmentLinksPanelModel) {
    const user = panel.model;
    if (!user?.id) {
      return 'Enrollment links';
    }
    return `Enrollment links: ${user.data.display || user.id}`;
  }

  generatePanelContent({ model }: WorkspaceModelFactoryEvent<EnrollmentLinksPanelModel>) {
    return <EnrollmentLinksPanelWidget key={model.id} model={model} />;
  }
}
