import * as React from 'react';
import { WorkspaceModelFactoryEvent } from '@projectstorm/react-workspaces-core';
import {
  SharedModelPanelFactory,
  SharedModelPanelModel,
  SharedModelPanelModelOptions
} from '../_shared/SharedModelPanelFactory';
import { UserSessionsPanelWidget } from './UserSessionsPanelWidget';

export class UserSessionsPanelModel extends SharedModelPanelModel {
  constructor(options?: SharedModelPanelModelOptions) {
    super(UserSessionsPanelFactory.TYPE, options);
    this.setExpand(true, true);
  }
}

export class UserSessionsPanelFactory extends SharedModelPanelFactory<UserSessionsPanelModel> {
  static TYPE = 'databrowser/user-sessions';

  constructor() {
    super({
      icon: 'desktop',
      color: 'mediumpurple',
      name: 'Sessions',
      allowManualCreation: false,
      isMultiple: true,
      type: UserSessionsPanelFactory.TYPE,
      category: 'Databrowser'
    });
  }

  _generateModel() {
    return new UserSessionsPanelModel();
  }

  getSimpleName(panel: UserSessionsPanelModel) {
    const user = panel.model;
    if (!user?.id) return 'Sessions';
    return `Sessions · ${user.data.display || user.id}`;
  }

  generatePanelContent({ model }: WorkspaceModelFactoryEvent<UserSessionsPanelModel>) {
    return <UserSessionsPanelWidget key={model.id} model={model} />;
  }
}
