import {
  ActionStore,
  ActionValidationState,
  CoupledAction,
  CoupledActionEvent,
  inject,
  ioc,
  WorkspaceStore
} from '@journeyapps/reactor-mod';
import { SchemaModelObject } from '../../core/SchemaModelObject';
import { DataBrowserEntities } from '../../entities';
import { ObjectJsonDiffPanelModel } from '../../panels/object-json-diff/ObjectJsonDiffPanelModel';

type CompareEvent = CoupledActionEvent<SchemaModelObject, SchemaModelObject>;

export class CompareObjectJsonAction extends CoupledAction<SchemaModelObject, SchemaModelObject> {
  static ID = 'COMPARE_OBJECT_JSON';

  static get() {
    return ioc.get(ActionStore).getActionByID<CompareObjectJsonAction>(this.ID);
  }

  @inject(WorkspaceStore)
  accessor workspaceStore: WorkspaceStore;

  constructor() {
    super({
      id: CompareObjectJsonAction.ID,
      name: 'Compare JSON with…',
      icon: 'code-compare',
      source: DataBrowserEntities.SCHEMA_MODEL_OBJECT,
      target: DataBrowserEntities.SCHEMA_MODEL_OBJECT,
      validators: [
        {
          validate: (event: Partial<CompareEvent>) => {
            const left = event?.sourceEntity;
            const right = event?.targetEntity;
            if (
              left &&
              right &&
              left.id === right.id &&
              left.definition.key === right.definition.key &&
              left.definition.connection.id === right.definition.connection.id
            ) {
              return { type: ActionValidationState.HIDDEN };
            }
            return { type: ActionValidationState.ALLOWED };
          }
        }
      ]
    });
  }

  async fireEvent({ sourceEntity, targetEntity }: CompareEvent) {
    this.workspaceStore.addModel(new ObjectJsonDiffPanelModel(sourceEntity, targetEntity));
  }
}
