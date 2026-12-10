import * as React from 'react';
import { useEffect, useRef } from 'react';
import { Page, PageRow } from '../../core/query/Page';
import type { QueryPanelModel } from './QueryPanelFactory';
import {
  ActionSource,
  ComboBoxItem,
  ioc,
  LoadingPanelWidget,
  MultiSelectChangeEvent,
  MultiSelectTableWidget,
  ScrollableDivCss,
  System,
  TableButtonWidget,
  TableRowContextMenuEvent,
  themed
} from '@journeyapps/reactor-mod';
import { AbstractQuery } from '../../core/query/AbstractQuery';
import { SimpleQuery } from '../../core/query/query-simple/SimpleQuery';
import { showColumnMenu } from './showColumnMenu';
import { QueryViewEntity } from '../../core/query/QueryViewEntity';
import { observer } from 'mobx-react';
import { DataBrowserEntities } from '../../entities';
import { SchemaModelObject } from '../../core/SchemaModelObject';
import { deleteSchemaModels } from '../../core/delete-schema-models';
import { EditSchemaModelAction } from '../../actions/schema-model/EditSchemaModelAction';
import { CompareObjectJsonAction } from '../../actions/schema-model/CompareObjectJsonAction';
import { ViewUserEnrollmentAction } from '../../actions/schema-model/ViewUserEnrollmentAction';
import { ColumnDisplayWidget } from '../../core/query/widgets/ColumnDisplayWidget';

export interface PageResultsWidgetProps {
  panel: QueryPanelModel;
  page: Page;
  query: AbstractQuery;
  view?: QueryViewEntity;
  onQueryChange?: () => void;
  selectedModels: SchemaModelObject[];
  onSelectionChange: (event: MultiSelectChangeEvent<PageRow>) => void;
  scrollTop: number;
  scrollLeft: number;
  className?: any;
  onScroll: (offsets: { top: number; left: number }) => void;
}

export const PageResultsWidget: React.FC<PageResultsWidgetProps> = observer((props) => {
  const system = ioc.get(System);
  const rows = props.page.loading ? [] : props.page.asRows();
  const selectedRowKeys = props.selectedModels.map((model) => model.id);
  const ref = useRef<HTMLDivElement>(null);

  const { query, view, onQueryChange } = props;
  const filterState = query instanceof SimpleQuery ? query.filterState : undefined;
  const columns = query.getColumns().filter((column) => !view || view.isColumnVisible(column.key));
  const headers = columns.map((column) => {
    if (!view) {
      return column;
    }
    return {
      ...column,
      display: (
        <div onContextMenu={(event) => showColumnMenu({ event, field: column.key, filterState, view, onQueryChange })}>
          {column.display}
        </div>
      )
    };
  });

  const editObject = (row: PageRow) =>
    EditSchemaModelAction.get().fireAction({
      source: ActionSource.BUTTON,
      targetEntity: row.model,
      sourcePanel: props.panel
    });
  headers.push({
    key: 'sector:actions',
    display: <ColumnDisplayWidget label="Actions" />,
    shrink: true,
    accessor: (_cell, row: PageRow) => (
      <S.RowActions>
        <TableButtonWidget icon="pencil" tooltip="Edit object" action={() => editObject(row)} />
        {row.definition.isUserModel &&
          row.model.model?.persisted &&
          ViewUserEnrollmentAction.get().renderAsButton(
            (button) => <S.EnrollmentButton {...button} label={undefined} />,
            { targetEntity: row.model }
          )}
      </S.RowActions>
    )
  });

  const showContextMenu = ({ position, row }: TableRowContextMenuEvent<PageRow>) => {
    const definition = system.getDefinition<SchemaModelObject>(DataBrowserEntities.SCHEMA_MODEL_OBJECT);
    const isSelectedRow = props.selectedModels.some((model) => model.id === row.model.id);

    const selectedItems: ComboBoxItem[] =
      isSelectedRow && props.selectedModels.length > 1
        ? [
            {
              key: 'delete-selected',
              title: `Delete selected [${props.selectedModels.length}]`,
              group: 'Selected',
              icon: 'trash',
              action: async () => {
                await deleteSchemaModels({
                  models: props.selectedModels
                });
              }
            }
          ]
        : [];

    if (isSelectedRow && props.selectedModels.length === 2) {
      const [sourceEntity, targetEntity] = props.selectedModels;
      selectedItems.unshift({
        key: 'compare-selected',
        title: 'Compare selected JSON',
        group: 'Selected',
        icon: 'code-compare',
        action: async () => {
          await CompareObjectJsonAction.get().fireAction({
            source: ActionSource.RIGHT_CLICK,
            sourceEntity,
            targetEntity
          });
        }
      });
    }
    definition.showContextMenuForEntity(row.model, position, {
      additionalItems: selectedItems
    } as any);
  };

  useEffect(() => {
    if (!ref.current) {
      return;
    }
    if (ref.current.scrollTop !== props.scrollTop) {
      ref.current.scrollTop = props.scrollTop;
    }
    if (ref.current.scrollLeft !== props.scrollLeft) {
      ref.current.scrollLeft = props.scrollLeft;
    }
  }, [props.scrollLeft, props.scrollTop]);

  return (
    <LoadingPanelWidget loading={props.page.loading}>
      {() => (
        <S.Container
          className={props.className}
          ref={ref}
          onScroll={(event) => {
            const target = event.currentTarget;
            props.onScroll({
              top: target.scrollTop,
              left: target.scrollLeft
            });
          }}
        >
          <MultiSelectTableWidget
            onContextMenu={showContextMenu}
            onRowDoubleClick={({ row }) => void editObject(row)}
            selectedRowKeys={selectedRowKeys}
            onSelectionChange={props.onSelectionChange}
            rows={rows}
            columns={headers}
          />
        </S.Container>
      )}
    </LoadingPanelWidget>
  );
});

namespace S {
  export const EnrollmentButton = themed(TableButtonWidget)`
    background: ${(p) => p.theme.buttonPrimary.background};
    border: 1px solid ${(p) => p.theme.buttonPrimary.border};
    color: ${(p) => p.theme.buttonPrimary.icon};
    opacity: 1;

    > div {
      opacity: 1;
    }

    &:hover {
      color: ${(p) => p.theme.buttonPrimary.colorHover};
    }
  `;

  export const RowActions = themed.div`
    display: flex;
    align-items: center;
    gap: 5px;
  `;

  export const Container = themed.div`
    position: relative;
    overflow: auto;
    height: 100%;
    ${ScrollableDivCss};
  `;

  export const RowsLoading = themed.div`
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 180px;
  `;
}
