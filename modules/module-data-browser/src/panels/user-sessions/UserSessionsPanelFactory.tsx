import * as React from 'react';
import { observable } from 'mobx';
import type { EnrollmentLink } from '../../core/EnrollmentLink';
import { WorkspaceModelFactoryEvent } from '@projectstorm/react-workspaces-core';
import {
  SharedModelPanelFactory,
  SharedModelPanelModel,
  SharedModelPanelModelOptions
} from '../_shared/SharedModelPanelFactory';
import { UserSessionsPanelWidget } from './UserSessionsPanelWidget';

interface UserSessionsPanelModelOptions extends SharedModelPanelModelOptions {
  enrollmentLink?: EnrollmentLink;
}

export class UserSessionsPanelModel extends SharedModelPanelModel {
  @observable accessor enrollmentLink: EnrollmentLink | null;

  constructor(options?: UserSessionsPanelModelOptions) {
    super(UserSessionsPanelFactory.TYPE, options);
    this.enrollmentLink = options?.enrollmentLink;
    this.setExpand(true, true);
  }

  encodeEntities() {
    return { ...super.encodeEntities(), enrollmentLink: this.enrollmentLink };
  }

  async decodeEntities(data: ReturnType<this['encodeEntities']>) {
    this.enrollmentLink = data.enrollmentLink;
    await super.decodeEntities(data);
  }

  setEnrollmentLink(link: EnrollmentLink | null) {
    this.enrollmentLink = link;
    this.triggerSerialize();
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
    if (!user?.id) {
      return 'Sessions';
    }
    return `Sessions: ${user.data.display || user.id}`;
  }

  generatePanelContent({ model }: WorkspaceModelFactoryEvent<UserSessionsPanelModel>) {
    return <UserSessionsPanelWidget key={model.id} model={model} />;
  }
}
