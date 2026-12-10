import * as React from 'react';
import { ioc, TableColumn } from '@journeyapps/reactor-mod';
import * as _ from 'lodash';
import { PageRow } from '../Page';
import { CellDisplayWidget } from '../widgets/CellDisplayWidget';
import { SmartColumnWidget } from '../widgets/SmartColumnWidget';
import { SmartCellDisplayWidget } from '../widgets/SmartCellDisplayWidget';
import { SmartBelongsToDisplayWidget } from '../widgets/SmartBelongsToDisplayWidget';
import { ColumnDisplayWidget } from '../widgets/ColumnDisplayWidget';
import { IDCellDisplayWidget } from '../widgets/IDCellDisplayWidget';
import { SchemaModelDefinition } from '../../SchemaModelDefinition';
import { AbstractConnection } from '../../AbstractConnection';
import { SortDirection } from './SimpleQueryTypes';
import { SimpleQuerySortState } from './SimpleQuerySortState';
import { SimpleQueryFilterState } from './SimpleQueryFilterState';
import { StandardModelFields, idVariable } from '../StandardModelFields';
import { TypeEngine } from '../../../forms/TypeEngine';
import { setupBelongsToFilter } from '../../../forms/types/belongs-to-filter';
import { Condition, SimpleFilter, Statement } from '../filters';
import { OrderedSchemaFieldType } from '../../SchemaModelDefinition';

export interface BuildSimpleQueryColumnsOptions {
  definition: SchemaModelDefinition;
  connection: AbstractConnection;
  sortState?: SimpleQuerySortState;
  filterState?: SimpleQueryFilterState;
}

export const buildSimpleQueryColumns = (options: BuildSimpleQueryColumnsOptions): TableColumn[] => {
  const fields = options.definition.getOrderedFieldsAndRelationships();
  const labels = options.definition.getTableColumnOptions(fields);
  const getSortLabel = (field: string, label: string) => {
    const direction = options.sortState?.getSort(field)?.direction;
    if (!direction) {
      return label;
    }
    return `${label} ${direction === SortDirection.ASC ? '↓' : '↑'}`;
  };

  return [
    {
      key: StandardModelFields.ID,
      display: options.filterState ? (
        <SmartColumnWidget
          variable={idVariable}
          label={labels[StandardModelFields.ID]}
          typeLabel={ioc.get(TypeEngine).getHandler(idVariable.type)?.getTypeLabel?.(idVariable.type)}
          filter={options.filterState.getFilter(StandardModelFields.ID)}
          filterChanged={async (filter) => {
            if (!filter) {
              options.filterState.getFilter(StandardModelFields.ID)?.delete();
              return;
            }
            options.filterState.setFilter(StandardModelFields.ID, filter);
          }}
        />
      ) : (
        <ColumnDisplayWidget label={labels[StandardModelFields.ID]} />
      ),
      noWrap: true,
      shrink: true,
      accessor: (cell, row: PageRow) => {
        return <IDCellDisplayWidget id={row.model.id} />;
      }
    },
    {
      key: StandardModelFields.UPDATED_AT,
      display: (
        <ColumnDisplayWidget
          label={getSortLabel(StandardModelFields.UPDATED_AT, labels[StandardModelFields.UPDATED_AT])}
          onClick={
            options.sortState &&
            (async () => {
              options.sortState.cycleSort(StandardModelFields.UPDATED_AT);
            })
          }
        />
      ),
      noWrap: true,
      shrink: true,
      accessor: (cell, row: PageRow) => (
        <CellDisplayWidget name={StandardModelFields.UPDATED_AT} cell={row.model.updated_at} row={row} />
      )
    },
    ...fields.flatMap((entry) => {
      if (entry.type === OrderedSchemaFieldType.BELONGS_TO) {
        const variable = entry.variable;
        const relationship = entry.object;
        return [
          {
            key: variable.name,
            display: options.filterState ? (
              <SmartColumnWidget
                variable={options.definition.definition.belongsToVars[variable.relationship]}
                label={labels[entry.key]}
                typeLabel={`Belongs To: ${relationship.foreignType.label}`}
                filter={options.filterState.getFilter(variable.name)}
                setupFilter={async ({ filter }) => {
                  return await setupBelongsToFilter({
                    definition: options.definition,
                    relationship,
                    variable,
                    filter
                  });
                }}
                filterChanged={async (filter) => {
                  if (!filter) {
                    options.filterState.getFilter(variable.name)?.delete();
                    return;
                  }
                  options.filterState.setFilter(variable.name, filter);
                }}
              />
            ) : (
              <ColumnDisplayWidget label={labels[entry.key]} />
            ),
            noWrap: true,
            accessor: (cell, row: PageRow) => {
              return (
                <SmartBelongsToDisplayWidget
                  variable_id={variable}
                  row={row}
                  connection={options.connection}
                  filterBelongsTo={
                    options.filterState &&
                    (async (object) => {
                      options.filterState.setFilter(
                        variable.name,
                        new SimpleFilter(variable, [new Statement(Condition.EQUALS, object.id)])
                      );
                    })
                  }
                />
              );
            }
          } as TableColumn
        ];
      }

      const attribute = entry.object;
      return [
        {
          key: attribute.name,
          display:
            options.filterState && options.sortState ? (
              <SmartColumnWidget
                variable={attribute}
                label={labels[entry.key]}
                typeLabel={ioc.get(TypeEngine).getHandler(attribute.type)?.getTypeLabel?.(attribute.type)}
                filter={options.filterState.getFilter(attribute.name)}
                sortDirection={options.sortState.getSort(attribute.name)?.direction}
                onToggleSort={async () => {
                  options.sortState.cycleSort(attribute.name);
                }}
                filterChanged={async (filter) => {
                  if (!filter) {
                    options.filterState.getFilter(attribute.name)?.delete();
                    return;
                  }
                  options.filterState.setFilter(attribute.name, filter);
                }}
              />
            ) : (
              <ColumnDisplayWidget label={labels[entry.key]} />
            ),
          noWrap: true,
          accessor: (cell, row: PageRow) => {
            return <SmartCellDisplayWidget name={attribute.name} row={row} />;
          }
        } as TableColumn
      ];
    })
  ];
};
