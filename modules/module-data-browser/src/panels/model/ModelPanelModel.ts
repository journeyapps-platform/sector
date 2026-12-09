import { SharedModelPanelModel, SharedModelPanelModelOptions } from '../_shared/SharedModelPanelFactory';

export class ModelPanelModel extends SharedModelPanelModel {
  static TYPE = 'databrowser/model';

  constructor(options?: SharedModelPanelModelOptions) {
    super(ModelPanelModel.TYPE, options);
  }
}
