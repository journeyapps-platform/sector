import { EntityInput, GroupInput, SelectInput, TextInput } from '@journeyapps/reactor-mod';
import { SchemaModelDefinition } from '../../core/SchemaModelDefinition';
import { SchemaModelObject } from '../../core/SchemaModelObject';
import { DataBrowserEntities } from '../../entities';

export enum RelationshipFilterMode {
  LOOKUP = 'lookup',
  ID = 'id'
}

export interface RelationshipFilterValue {
  mode: RelationshipFilterMode;
  object: SchemaModelObject | null;
  id: string;
}

export class RelationshipFilterInput extends GroupInput<RelationshipFilterValue> {
  constructor(definition: SchemaModelDefinition) {
    const mode = new SelectInput<RelationshipFilterMode>({
      name: 'mode',
      value: RelationshipFilterMode.LOOKUP,
      options: {
        [RelationshipFilterMode.LOOKUP]: 'Lookup',
        [RelationshipFilterMode.ID]: 'Relationship ID'
      }
    });
    const object = new EntityInput({
      name: 'object',
      entityType: DataBrowserEntities.SCHEMA_MODEL_OBJECT,
      parent: definition,
      value: null
    });
    const id = new TextInput({ name: 'id', placeholder: 'Enter ID…', visible: false });
    super({
      name: 'value',
      label: definition.definition.label || definition.key,
      inputs: [mode, object, id]
    });
    mode.registerListener({
      valueChanged: () => {
        const useId = mode.value === RelationshipFilterMode.ID;
        object.update({ visible: !useId });
        id.update({ visible: useId });
        if (useId && !id.value && object.value) id.setValue(object.value.id);
      }
    });
  }
}
