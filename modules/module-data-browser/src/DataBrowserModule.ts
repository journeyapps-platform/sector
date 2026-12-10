import {
  AbstractReactorModule,
  ActionStore,
  PrefsStore,
  ReactorModuleInitEvent,
  ReactorModuleRegisterEvent,
  System,
  WorkspaceStore
} from '@journeyapps/reactor-mod';
import { ConnectionStore } from './stores/ConnectionStore';
import { ConnectionEntityDefinition } from './entities/ConnectionEntityDefinition';
import { ManualConnectionFactory } from './core/types/ManualConnectionFactory';
import { ConnectionFactoryEntityDefinition } from './entities/ConnectionFactoryEntityDefinition';
import { AddConnectionAction } from './actions/connections/AddConnectionAction';
import { RemoveConnectionAction } from './actions/connections/RemoveConnectionAction';
import { SetConnectionColorAction } from './actions/connections/SetConnectionColorAction';
import { SchemaModelDefinitionEntityDefinition } from './entities/SchemaModelDefinitionEntityDefinition';
import { QueryPanelFactory } from './panels/query/QueryPanelFactory';
import { QuerySchemaModelAction } from './actions/schema-definitions/QuerySchemaModelAction';
import { SearchModelAction } from './actions/schema-definitions/SearchModelAction';
import { QueryEntityDefinition } from './entities/QueryEntityDefinition';
import { ModelPanelFactory } from './panels/model/ModelPanelFactory';
import { CreateModelAction } from './actions/schema-definitions/CreateModelAction';
import { SchemaModelObjectEntityDefinition } from './entities/SchemaModelObjectEntityDefinition';
import { EditSchemaModelAction } from './actions/schema-model/EditSchemaModelAction';
import { TypeEngine } from './forms/TypeEngine';
import { ViewSchemaModelAsJsonAction } from './actions/schema-model/ViewSchemaModelAsJsonAction';
import { ViewHasManyAction } from './actions/schema-model/ViewHasManyAction';
import { DeleteSchemaModelAction } from './actions/schema-model/DeleteSchemaModelAction';
import { ViewUserEnrollmentAction } from './actions/schema-model/ViewUserEnrollmentAction';
import { CompareObjectJsonAction } from './actions/schema-model/CompareObjectJsonAction';
import { ObjectJsonDiffPanelFactory } from './panels/object-json-diff/ObjectJsonDiffPanelFactory';
import { ModelJsonPanelFactory } from './panels/model-json/ModelJsonPanelFactory';
import { SchemaModelIndexDefinition } from './entities/SchemaModelIndexDefinition';
import { SavedQueryStore } from './stores/SavedQueryStore';
import { QueryViewStore } from './stores/QueryViewStore';
import { QueryViewEntityDefinition } from './entities/QueryViewEntityDefinition';
import { OpenQueryViewAction } from './actions/query-views/OpenQueryViewAction';
import { CreateQueryViewAction } from './actions/query-views/CreateQueryViewAction';
import { EditQueryViewAction } from './actions/query-views/EditQueryViewAction';
import { RemoveQueryViewAction } from './actions/query-views/RemoveQueryViewAction';
import { SavedQueryEntityDefinition } from './entities/SavedQueryEntityDefinition';
import { OpenSavedQueryAction } from './actions/saved-queries/OpenSavedQueryAction';
import { RemoveSavedQueryAction } from './actions/saved-queries/RemoveSavedQueryAction';
import { registerQueryControlPreferences } from './preferences/QueryControlPreferences';
import { registerSchemaOrderingPreferences } from './preferences/SchemaOrderingPreferences';
import { SchemaColumnNamingPreference } from './preferences/SchemaColumnNamingPreference';
import { ObjectEditorBehaviorPreference } from './preferences/ObjectEditorBehaviorPreference';

export class DataBrowserModule extends AbstractReactorModule {
  constructor() {
    super({
      name: 'Data Browser'
    });
  }

  register(event: ReactorModuleRegisterEvent) {
    const { ioc } = event;
    const system = ioc.get(System);
    const actionStore = ioc.get(ActionStore);
    const workspaceStore = ioc.get(WorkspaceStore);

    let connectionStore = new ConnectionStore();
    ioc.bind(TypeEngine).toConstantValue(new TypeEngine());

    connectionStore.registerConnectionFactory(new ManualConnectionFactory());

    actionStore.registerAction(new AddConnectionAction());
    actionStore.registerAction(new RemoveConnectionAction());
    actionStore.registerAction(new SetConnectionColorAction());
    actionStore.registerAction(new QuerySchemaModelAction());
    actionStore.registerAction(new SearchModelAction());
    actionStore.registerAction(new CreateModelAction());
    actionStore.registerAction(new EditSchemaModelAction());
    actionStore.registerAction(new ViewSchemaModelAsJsonAction());
    actionStore.registerAction(new ViewHasManyAction());
    actionStore.registerAction(new DeleteSchemaModelAction());
    actionStore.registerAction(new ViewUserEnrollmentAction());
    actionStore.registerAction(new CompareObjectJsonAction());
    actionStore.registerAction(new OpenSavedQueryAction());
    actionStore.registerAction(new RemoveSavedQueryAction());
    actionStore.registerAction(new OpenQueryViewAction());
    actionStore.registerAction(new CreateQueryViewAction());
    actionStore.registerAction(new EditQueryViewAction());
    actionStore.registerAction(new RemoveQueryViewAction());

    event.registerStore(ConnectionStore, connectionStore);
    event.registerStore(SavedQueryStore, new SavedQueryStore());
    event.registerStore(QueryViewStore, new QueryViewStore());
    registerQueryControlPreferences(ioc.get(PrefsStore));
    registerSchemaOrderingPreferences(ioc.get(PrefsStore));
    ioc.get(PrefsStore).registerPreference(new SchemaColumnNamingPreference());
    ioc.get(PrefsStore).registerPreference(new ObjectEditorBehaviorPreference());

    system.registerDefinition(new ConnectionEntityDefinition());
    system.registerDefinition(new ConnectionFactoryEntityDefinition());
    system.registerDefinition(new SchemaModelDefinitionEntityDefinition());
    system.registerDefinition(new SchemaModelObjectEntityDefinition());
    system.registerDefinition(new SchemaModelIndexDefinition());
    system.registerDefinition(new QueryEntityDefinition());
    system.registerDefinition(new SavedQueryEntityDefinition());
    system.registerDefinition(new QueryViewEntityDefinition());

    workspaceStore.registerFactory(new QueryPanelFactory());
    workspaceStore.registerFactory(new ModelPanelFactory());
    workspaceStore.registerFactory(new ModelJsonPanelFactory());
    workspaceStore.registerFactory(new ObjectJsonDiffPanelFactory());
  }

  async init(_event: ReactorModuleInitEvent): Promise<any> {}
}
