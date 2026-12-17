import * as React from 'react';
import { useEffect, useMemo, useState } from 'react';
import {
  BorderLayoutWidget,
  PanelButtonMode,
  PanelButtonWidget,
  PanelPlaceholderWidget,
  DateRangeSelectorWidget,
  InputContainerWidget,
  PaginatedCollectionWidget,
  PANEL_CONTENT_PADDING,
  TreeContentWidget,
  TreeWidget,
  useDisplayDateOptions,
  styled
} from '@journeyapps/reactor-mod';
import { computeDateTimeParts, displayDateTime } from '@journeyapps/reactor-lib-utils';
import { observer } from 'mobx-react';
import { ElevatedPanelWidget } from '../_shared/ElevatedPanelWidget';
import { action } from 'mobx';
import { PaginatedCollection } from '@journeyapps/reactor-lib-data-layer';
import { AuditEventCrudMode, V4AuditEvent, V4AuditEventListResponse } from '@ja-platform/sdk-backend-v4';
import { AuditLogEventWidget } from './AuditLogEventWidget';
import { AbstractConnection } from '../../core/AbstractConnection';
import type { AuditLogsPanelModel } from './AuditLogsPanelFactory';
import { AuditControlsWidget } from './AuditControlsWidget';
import { AuditGrouping, groupAuditEvents } from './groupAuditEvents';

interface AuditLogsPanelWidgetProps {
  panel_model: AuditLogsPanelModel;
  connection: AbstractConnection;
}

export const AuditLogsPanelWidget: React.FC<AuditLogsPanelWidgetProps> = ({ connection, panel_model }) => (
  <ElevatedPanelWidget connection={connection}>
    {(ready) => <AuditLogsWidget connection={ready} panel_model={panel_model} />}
  </ElevatedPanelWidget>
);

const AuditLogsWidget: React.FC<AuditLogsPanelWidgetProps> = observer(({ connection, panel_model }) => {
  const { start, end, filters, grouping } = panel_model;
  const display = useDisplayDateOptions();
  const collection = useMemo(
    () =>
      new PaginatedCollection<V4AuditEvent, V4AuditEventListResponse>({
        loaderIterator: () =>
          connection.getAuditEventsClient().getAuditEvents.paginate({
            start_time: start,
            end_time: end,
            crud: AuditEventCrudMode.RELEVANT,
            ...filters
          }),
        transformer: (res) => res.entries,
        hasMore: (res) => res.more
      }),
    [connection, start, end, filters]
  );

  useEffect(() => {
    void collection.loadInitialData().catch(() => {
      /* The collection exposes its failed state below. */
    });
    return () => collection.clear();
  }, [collection]);

  const [expanded, setExpanded] = useState<Set<number>>();
  useEffect(() => {
    setExpanded(undefined);
  }, [collection, grouping, display.local]);

  const groups = grouping === AuditGrouping.NONE ? null : groupAuditEvents(collection.items, grouping, display.local);
  const isExpanded = (key: number) => expanded?.has(key) ?? groups?.size === 1;
  const allExpanded = groups && Array.from(groups.keys()).every(isExpanded);

  const renderEvents = (events: V4AuditEvent[]) =>
    events.map((event) => <S.AuditLogEvent model={panel_model} event={event} key={event._id.toHexString()} />);

  const groupLabel = (start: number) => {
    const options = { ...display, date: new Date(start) };
    if (grouping === AuditGrouping.HOUR) {
      return displayDateTime(options);
    }
    const { display_date, zone } = computeDateTimeParts(options);
    if (display.zone) {
      return `${display_date} (${zone})`;
    }
    return display_date;
  };

  const renderTimeline = () => {
    if (!groups) {
      return renderEvents(collection.items);
    }
    return Array.from(groups, ([startTime, events]) => (
      <S.Group
        key={startTime}
        label={groupLabel(startTime)}
        label2={`${events.length} loaded`}
        collapsed={!isExpanded(startTime)}
        onCollapsedChanged={(collapsed) => {
          setExpanded((previous) => {
            const next = new Set(previous);
            if (collapsed) {
              next.delete(startTime);
            } else {
              next.add(startTime);
            }
            return next;
          });
        }}
      >
        {(depth) => <S.GroupContent depth={depth}>{renderEvents(events)}</S.GroupContent>}
      </S.Group>
    ));
  };

  return (
    <BorderLayoutWidget
      top={
        <S.Toolbar>
          <InputContainerWidget label="Date Range">
            <DateRangeSelectorWidget
              start={panel_model.start}
              end={panel_model.end}
              changed={(start, end) => {
                action(() => {
                  panel_model.start = start;
                  panel_model.end = end;
                })();
              }}
            />
          </InputContainerWidget>
          <AuditControlsWidget model={panel_model}>
            {groups?.size > 0 && (
              <S.GroupToggle
                mode={PanelButtonMode.LINK}
                icon={allExpanded ? 'angles-up' : 'angles-down'}
                tooltip={allExpanded ? 'Collapse all groups' : 'Expand all groups'}
                action={async () => setExpanded(allExpanded ? new Set() : new Set(groups.keys()))}
              />
            )}
          </AuditControlsWidget>
        </S.Toolbar>
      }
    >
      {collection.failed ? (
        <PanelPlaceholderWidget
          text="Could not load audit logs. Check your access and date range."
          icon="triangle-exclamation"
          center
        />
      ) : !collection.loading && collection.items.length === 0 ? (
        <PanelPlaceholderWidget text="No events match these filters and date range." icon="list" center />
      ) : (
        <S.Results collection={collection}>{renderTimeline()}</S.Results>
      )}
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

  export const Results = styled(PaginatedCollectionWidget)`
    padding: ${PANEL_CONTENT_PADDING}px;
    height: 100%;
    box-sizing: border-box;
  `;

  export const GroupToggle = styled(PanelButtonWidget)`
    padding-inline: 2px 5px;
  `;

  export const Group = styled(TreeWidget)`
    margin-bottom: 5px;
  `;

  export const GroupContent = styled(TreeContentWidget)`
    flex-direction: column;
    align-items: stretch;
  `;

  export const AuditLogEvent = styled(AuditLogEventWidget)`
    padding: 5px;
    margin-bottom: 5px;

    /* Remove only the tree indent around the expanded diff cards. */
    & :has(> .audit-event-diff) {
      margin-left: 0;
    }
  `;
}
