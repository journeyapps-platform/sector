import * as React from 'react';
import { FilterBarWidget } from '../../_shared/FilterBarWidget';
import { SimpleQuery } from '../../../core/query/query-simple/SimpleQuery';
import { SmartFilterMetadataWidget } from '../../../core/query/widgets/SmartFilterWidget';

export interface FilterControlsWidgetProps {
  simpleQuery: SimpleQuery;
  goToPage?: (index: number) => any;
}

export const FilterControlsWidget: React.FC<FilterControlsWidgetProps> = (props) => {
  const { filterState } = props.simpleQuery;
  return (
    <FilterBarWidget
      fields={filterState.getFilterableFields()}
      filters={filterState.getActiveFilters().map(({ variable, filter }) => ({
        key: variable.name,
        label: variable.label || variable.name,
        metadata: <SmartFilterMetadataWidget filter={filter} variable={filter.variable} />,
        clear: () => {
          filter.delete();
          props.goToPage?.(0);
        }
      }))}
      edit={async (key, event) => {
        await filterState.setupFilterForField(key, event);
        props.goToPage?.(0);
      }}
    />
  );
};
