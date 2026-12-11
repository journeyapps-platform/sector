import { EntityAction, EntityActionEvent, inject, WorkspaceStore } from '@journeyapps/reactor-mod';
import { ColumnSetEntity } from '../../core/query/ColumnSetEntity';
import { SimpleQuery } from '../../core/query/query-simple/SimpleQuery';
import { DataBrowserEntities } from '../../entities';
import { QueryPanelModel } from '../../panels/query/QueryPanelFactory';

export class OpenColumnSetAction extends EntityAction<ColumnSetEntity> {
  static ID = 'OPEN_QUERY_VIEW';

  @inject(WorkspaceStore)
  accessor workspaceStore: WorkspaceStore;

  constructor() {
    super({
      id: OpenColumnSetAction.ID,
      name: 'Open column set',
      icon: 'table',
      target: DataBrowserEntities.QUERY_VIEW
    });
  }

  async fireEvent({ targetEntity }: EntityActionEvent<ColumnSetEntity>) {
    const query = new SimpleQuery({ definition: targetEntity.definition, limit: 30 });
    this.workspaceStore.addModel(new QueryPanelModel(query, targetEntity.id));
  }
}
