import {
  ActionStore,
  ActionValidationState,
  EntityAction,
  EntityActionEvent,
  inject,
  ioc
} from '@journeyapps/reactor-mod';
import { QueryViewEntity } from '../../core/query/QueryViewEntity';
import { DataBrowserEntities } from '../../entities';
import { QueryViewStore } from '../../stores/QueryViewStore';

export class RemoveQueryViewAction extends EntityAction<QueryViewEntity> {
  static ID = 'REMOVE_QUERY_VIEW';

  static get() {
    return ioc.get(ActionStore).getActionByID<RemoveQueryViewAction>(RemoveQueryViewAction.ID);
  }

  @inject(QueryViewStore)
  accessor viewStore: QueryViewStore;

  constructor() {
    super({
      id: RemoveQueryViewAction.ID,
      name: 'Delete column set',
      icon: 'trash',
      target: DataBrowserEntities.QUERY_VIEW,
      validators: [
        {
          validate: (event: Partial<EntityActionEvent<QueryViewEntity>>) => {
            if (event?.targetEntity?.isDefault) {
              return { type: ActionValidationState.HIDDEN };
            }
            return { type: ActionValidationState.ALLOWED };
          }
        }
      ]
    });
  }

  async fireEvent({ targetEntity }: EntityActionEvent<QueryViewEntity>) {
    await this.viewStore.removeView(targetEntity);
  }
}
