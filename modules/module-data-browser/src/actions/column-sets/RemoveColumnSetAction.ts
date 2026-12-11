import {
  ActionStore,
  ActionValidationState,
  EntityAction,
  EntityActionEvent,
  inject,
  ioc
} from '@journeyapps/reactor-mod';
import { ColumnSetEntity } from '../../core/query/ColumnSetEntity';
import { DataBrowserEntities } from '../../entities';
import { ColumnSetStore } from '../../stores/ColumnSetStore';

export class RemoveColumnSetAction extends EntityAction<ColumnSetEntity> {
  static ID = 'REMOVE_QUERY_VIEW';

  static get() {
    return ioc.get(ActionStore).getActionByID<RemoveColumnSetAction>(RemoveColumnSetAction.ID);
  }

  @inject(ColumnSetStore)
  accessor viewStore: ColumnSetStore;

  constructor() {
    super({
      id: RemoveColumnSetAction.ID,
      name: 'Delete column set',
      icon: 'trash',
      target: DataBrowserEntities.QUERY_VIEW,
      validators: [
        {
          validate: (event: Partial<EntityActionEvent<ColumnSetEntity>>) => {
            if (event?.targetEntity?.isDefault) {
              return { type: ActionValidationState.HIDDEN };
            }
            return { type: ActionValidationState.ALLOWED };
          }
        }
      ]
    });
  }

  async fireEvent({ targetEntity }: EntityActionEvent<ColumnSetEntity>) {
    await this.viewStore.removeView(targetEntity);
  }
}
