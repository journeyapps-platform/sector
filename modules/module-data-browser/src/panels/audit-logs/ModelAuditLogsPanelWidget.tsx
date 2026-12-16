import * as React from 'react';
import { useEffect, useState } from 'react';
import {
  BorderLayoutWidget,
  PanelPlaceholderWidget,
  DateRangeSelectorWidget,
  PaginatedCollectionWidget,
  PANEL_CONTENT_PADDING,
  ScrollableDivCss,
  styled
} from '@journeyapps/reactor-mod';
import { observer } from 'mobx-react';
import { ElevatedPanelWidget } from '../_shared/ElevatedPanelWidget';
import { action } from 'mobx';
import { PaginatedCollection } from '@journeyapps/reactor-lib-data-layer';
import { V4AuditEvent, V4AuditEventListRequest, V4AuditEventListResponse } from '@ja-platform/sdk-backend-v4';
import { AuditLogEventWidget } from './AuditLogEventWidget';
import { AbstractConnection } from '../../core/AbstractConnection';
import { SchemaModelObject } from '../../core/SchemaModelObject';

export interface BaseAuditLogsModel {
  start: Date;
  end: Date;
}

export interface ModelAuditLogsPanelWidgetProps {
  panel_model: BaseAuditLogsModel;
  connection: AbstractConnection;
  model?: SchemaModelObject;
}

export const ModelAuditLogsPanelWidget: React.FC<ModelAuditLogsPanelWidgetProps> = observer((props) => {
  return (
    <ElevatedPanelWidget connection={props.connection}>
      {(connection) => {
        if (props.model && !props.model.model?.persisted) {
          return <PanelPlaceholderWidget text="Save this object to view its audit logs." icon="cube" center />;
        }
        return <AuditLogsWidget connection={connection} panel_model={props.panel_model} model={props.model} />;
      }}
    </ElevatedPanelWidget>
  );
});

export interface AuditLogsWidgetProps {
  panel_model: BaseAuditLogsModel;
  model?: SchemaModelObject;
  connection: AbstractConnection;
}

export const AuditLogsWidget: React.FC<AuditLogsWidgetProps> = observer((props) => {
  const [collection, setCollection] = useState<PaginatedCollection<V4AuditEvent, V4AuditEventListResponse>>(null);

  useEffect(() => {
    let col = new PaginatedCollection<V4AuditEvent, V4AuditEventListResponse>({
      loaderIterator: () => {
        let opts: V4AuditEventListRequest = {
          start_time: props.panel_model.start,
          end_time: props.panel_model.end
        };
        if (props.model) {
          opts = {
            ...opts,
            model: props.model.definition.definition.name,
            object_id: props.model.model?.id
          };
        }
        return props.connection.getAuditEventsClient().getAuditEvents.paginate(opts);
      },
      transformer: (res) => res.entries,
      hasMore: (res) => res.more
    });

    setCollection(col);
    void col.loadInitialData().catch(() => {
      /* The collection exposes its failed state below. */
    });
  }, [props.connection, props.model, props.panel_model.start, props.panel_model.end]);

  return (
    <BorderLayoutWidget
      top={
        <S.Toolbar>
          <DateRangeSelectorWidget
            start={props.panel_model.start}
            end={props.panel_model.end}
            changed={(start, end) => {
              action(() => {
                props.panel_model.start = start;
                props.panel_model.end = end;
              })();
            }}
          />
        </S.Toolbar>
      }
    >
      {collection?.failed ? (
        <PanelPlaceholderWidget
          text="Could not load audit logs. Check your access and date range."
          icon="triangle-exclamation"
          center
        />
      ) : collection ? (
        <S.Content>
          <PaginatedCollectionWidget collection={collection}>
            {collection.items.map((i) => {
              return <S.AuditLogEvent event={i} key={i._id.toHexString()} />;
            })}
          </PaginatedCollectionWidget>
        </S.Content>
      ) : null}
    </BorderLayoutWidget>
  );
});

namespace S {
  export const Toolbar = styled.div`
    padding: 10px;
    background: ${(p) => p.theme.panels.titleBackground};
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    column-gap: 10px;
    row-gap: 5px;
  `;

  export const Content = styled.div`
    padding: ${PANEL_CONTENT_PADDING}px;
    height: 100%;
    overflow: auto;
    ${ScrollableDivCss};
  `;

  export const AuditLogEvent = styled(AuditLogEventWidget)`
    margin-bottom: 5px;
  `;
}
