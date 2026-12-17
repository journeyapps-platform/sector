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
import { BrowseEnrollmentLinkSessionsAction } from './actions/enrollment-links/BrowseEnrollmentLinkSessionsAction';
import { RevokeEnrollmentLinkAction } from './actions/enrollment-links/RevokeEnrollmentLinkAction';
import { EnrollmentLinkEntityDefinition } from './entities/EnrollmentLinkEntityDefinition';
import { LockSessionAction } from './actions/user-sessions/LockSessionAction';
import { WipeSessionAction } from './actions/user-sessions/WipeSessionAction';
import { UserSessionEntityDefinition } from './entities/UserSessionEntityDefinition';
import { BrowseUserSessionsAction } from './actions/schema-model/BrowseUserSessionsAction';
import { EnrollmentLinksPanelFactory } from './panels/enrollment-links/EnrollmentLinksPanelFactory';
import { UserSessionsPanelFactory } from './panels/user-sessions/UserSessionsPanelFactory';
import { ViewUserEnrollmentAction } from './actions/schema-model/ViewUserEnrollmentAction';
import { CompareObjectJsonAction } from './actions/schema-model/CompareObjectJsonAction';
import { ObjectJsonDiffPanelFactory } from './panels/object-json-diff/ObjectJsonDiffPanelFactory';
import { ModelJsonPanelFactory } from './panels/model-json/ModelJsonPanelFactory';
import { SchemaModelIndexDefinition } from './entities/SchemaModelIndexDefinition';
import { SavedQueryStore } from './stores/SavedQueryStore';
import { ColumnSetStore } from './stores/ColumnSetStore';
import { ColumnSetEntityDefinition } from './entities/ColumnSetEntityDefinition';
import { OpenColumnSetAction } from './actions/column-sets/OpenColumnSetAction';
import { CreateColumnSetAction } from './actions/column-sets/CreateColumnSetAction';
import { EditColumnSetAction } from './actions/column-sets/EditColumnSetAction';
import { RemoveColumnSetAction } from './actions/column-sets/RemoveColumnSetAction';
import { SavedQueryEntityDefinition } from './entities/SavedQueryEntityDefinition';
import { OpenSavedQueryAction } from './actions/saved-queries/OpenSavedQueryAction';
import { RemoveSavedQueryAction } from './actions/saved-queries/RemoveSavedQueryAction';
import { registerQueryControlPreferences } from './preferences/QueryControlPreferences';
import { registerSchemaOrderingPreferences } from './preferences/SchemaOrderingPreferences';
import { SchemaColumnNamingPreference } from './preferences/SchemaColumnNamingPreference';
import { ObjectEditorBehaviorPreference } from './preferences/ObjectEditorBehaviorPreference';
import { ViewAuditLogsAction } from './actions/connections/ViewAuditLogsAction';
import { ViewSchemaAuditLogsAction } from './actions/schema-definitions/ViewSchemaAuditLogsAction';
import { ViewModelAuditLogsAction } from './actions/schema-model/ViewModelAuditLogsAction';
import { ViewWebhookInvocationsAction } from './actions/webhooks/ViewWebhookInvocationsAction';
import { AuditLogsPanelFactory } from './panels/audit-logs/AuditLogsPanelFactory';
import { WebhookInvocationsPanelFactory } from './panels/webhook-invocations/WebhookInvocationsPanelFactory';
import { WebhookInvocationPanelFactory } from './panels/webhook-invocation/WebhookInvocationPanelFactory';
import { WebhookEntityDefinition } from './entities/WebhookEntityDefinition';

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

    actionStore.registerAction(new ViewAuditLogsAction());
    actionStore.registerAction(new ViewSchemaAuditLogsAction());
    actionStore.registerAction(new ViewModelAuditLogsAction());
    actionStore.registerAction(new ViewWebhookInvocationsAction());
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
    actionStore.registerAction(new BrowseUserSessionsAction());
    actionStore.registerAction(new BrowseEnrollmentLinkSessionsAction());
    actionStore.registerAction(new RevokeEnrollmentLinkAction());
    actionStore.registerAction(new LockSessionAction());
    actionStore.registerAction(new WipeSessionAction());
    actionStore.registerAction(new ViewUserEnrollmentAction());
    actionStore.registerAction(new CompareObjectJsonAction());
    actionStore.registerAction(new OpenSavedQueryAction());
    actionStore.registerAction(new RemoveSavedQueryAction());
    actionStore.registerAction(new OpenColumnSetAction());
    actionStore.registerAction(new CreateColumnSetAction());
    actionStore.registerAction(new EditColumnSetAction());
    actionStore.registerAction(new RemoveColumnSetAction());

    event.registerStore(ConnectionStore, connectionStore);
    event.registerStore(SavedQueryStore, new SavedQueryStore());
    event.registerStore(ColumnSetStore, new ColumnSetStore());
    registerQueryControlPreferences(ioc.get(PrefsStore));
    registerSchemaOrderingPreferences(ioc.get(PrefsStore));
    ioc.get(PrefsStore).registerPreference(new SchemaColumnNamingPreference());
    ioc.get(PrefsStore).registerPreference(new ObjectEditorBehaviorPreference());

    system.registerDefinition(new ConnectionEntityDefinition());
    system.registerDefinition(new WebhookEntityDefinition());
    system.registerDefinition(new EnrollmentLinkEntityDefinition());
    system.registerDefinition(new UserSessionEntityDefinition());
    system.registerDefinition(new ConnectionFactoryEntityDefinition());
    system.registerDefinition(new SchemaModelDefinitionEntityDefinition());
    system.registerDefinition(new SchemaModelObjectEntityDefinition());
    system.registerDefinition(new SchemaModelIndexDefinition());
    system.registerDefinition(new QueryEntityDefinition());
    system.registerDefinition(new SavedQueryEntityDefinition());
    system.registerDefinition(new ColumnSetEntityDefinition());

    workspaceStore.registerFactory(new AuditLogsPanelFactory());
    // Restore tabs saved before object audit logs became a filtered connection panel.
    workspaceStore.registerFactory(new AuditLogsPanelFactory('databrowser/model-audit-logs'));
    workspaceStore.registerFactory(new WebhookInvocationsPanelFactory());
    workspaceStore.registerFactory(new WebhookInvocationPanelFactory());
    workspaceStore.registerFactory(new QueryPanelFactory());
    workspaceStore.registerFactory(new EnrollmentLinksPanelFactory());
    workspaceStore.registerFactory(new UserSessionsPanelFactory());
    workspaceStore.registerFactory(new ModelPanelFactory());
    workspaceStore.registerFactory(new ModelJsonPanelFactory());
    workspaceStore.registerFactory(new ObjectJsonDiffPanelFactory());
  }

  async init(_event: ReactorModuleInitEvent): Promise<any> {}
}
