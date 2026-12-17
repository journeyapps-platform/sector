import { Variable } from '@journeyapps/db';
import { ArrayInput, DialogStore2, FormModel, ioc } from '@journeyapps/reactor-mod';
import { Relationship } from '@journeyapps/parser-schema';
import { SchemaModelDefinition } from '../../core/SchemaModelDefinition';
import { Condition, SimpleFilter, Statement, StatementMatch } from '../../core/query/filters';
import {
  RelationshipFilterInput,
  RelationshipFilterMode,
  RelationshipFilterValue
} from '../inputs/RelationshipFilterInput';
import { ClearableFilterFormDialogDirective } from './filters/ClearableFilterFormDialogDirective';

interface BelongsToFilterFormValue {
  values: RelationshipFilterValue[];
}

class BelongsToFilterForm extends FormModel<BelongsToFilterFormValue> {
  constructor(private foreignDefinition: SchemaModelDefinition) {
    super();

    this.addInput(
      new ArrayInput({
        name: 'values',
        label: 'Matches any of',
        value: [null],
        generate: () => new RelationshipFilterInput(foreignDefinition)
      })
    );
  }

  async hydrateFromFilter(filter?: SimpleFilter) {
    const values = await Promise.all(
      (filter?.statements || [])
        .map((statement) => `${statement.arg || ''}`)
        .filter((id) => !!id)
        .map(async (id): Promise<RelationshipFilterValue> => {
          const object = await this.foreignDefinition.resolve(id);
          if (object) {
            return { mode: RelationshipFilterMode.LOOKUP, object, id: '' };
          }
          return { mode: RelationshipFilterMode.ID, object: null, id };
        })
    );
    this.setValues({
      values: values.length ? values : [null]
    });
  }

  toFilter(variable: Variable): SimpleFilter | null {
    const ids = this.value()
      .values.map((value) => (value?.mode === RelationshipFilterMode.ID ? value.id?.trim() : value?.object?.id))
      .filter(Boolean);
    if (ids.length === 0) {
      return null;
    }
    return new SimpleFilter(
      variable,
      ids.map((id) => new Statement(Condition.EQUALS, id)),
      StatementMatch.ANY
    );
  }
}

export const setupBelongsToFilter = async (options: {
  definition: SchemaModelDefinition;
  relationship: Relationship;
  variable: Variable;
  filter?: SimpleFilter;
}) => {
  const foreignDefinition = options.definition.connection.getSchemaModelDefinitionByName(
    options.relationship.foreignType.name
  );
  const form = new BelongsToFilterForm(foreignDefinition);
  await form.hydrateFromFilter(options.filter);
  const result = await ioc.get(DialogStore2).showDialog(
    new ClearableFilterFormDialogDirective({
      title: `Filter ${options.relationship.name}`,
      form,
      filter: options.filter,
      handler: async () => {}
    })
  );
  if (!result) {
    return null;
  }
  return form.toFilter(options.variable);
};
