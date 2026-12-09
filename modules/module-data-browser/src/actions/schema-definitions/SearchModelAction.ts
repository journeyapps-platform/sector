import { ActionStore, EntityAction, EntityActionEvent, inject, ioc, WorkspaceStore } from '@journeyapps/reactor-mod';
import { SchemaModelDefinition } from '../../core/SchemaModelDefinition';
import { SearchQuery } from '../../core/query/SearchQuery';
import { DataBrowserEntities } from '../../entities';
import { QueryPanelModel } from '../../panels/query/QueryPanelFactory';

interface SearchModelEvent extends EntityActionEvent<SchemaModelDefinition> {
  term?: string;
  panel?: QueryPanelModel;
}

export class SearchModelAction extends EntityAction<SchemaModelDefinition, SearchModelEvent> {
  static ID = 'SEARCH_MODEL';

  static get() {
    return ioc.get(ActionStore).getActionByID<SearchModelAction>(SearchModelAction.ID);
  }

  @inject(WorkspaceStore)
  accessor workspaceStore: WorkspaceStore;

  constructor() {
    super({
      id: SearchModelAction.ID,
      name: 'Search all objects',
      icon: 'search',
      target: DataBrowserEntities.SCHEMA_MODEL_DEFINITION
    });
  }

  async fireEvent({ targetEntity, term, panel }: SearchModelEvent) {
    const text = term ?? (await this.dialogStore.showInputDialog({ title: `Search ${targetEntity.definition.label}` }));
    if (!text?.trim()) {
      return;
    }
    const search = new SearchQuery({ definition: targetEntity, term: text.trim() });
    if (panel?.query instanceof SearchQuery) {
      await panel.replaceQuery(search);
      return;
    }
    this.workspaceStore.addModel(new QueryPanelModel(search, panel?.activeView?.id));
  }
}
