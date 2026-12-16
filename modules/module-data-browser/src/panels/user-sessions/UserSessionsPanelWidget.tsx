import * as React from 'react';
import { faAndroid, faApple, faChrome, faLinux, faWindows } from '@fortawesome/free-brands-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { observer } from 'mobx-react';
import type { V4SessionUser } from '@ja-platform/sdk-backend-v4';
import { displayDateTime, toRelative } from '@journeyapps/reactor-lib-utils';
import {
  BatchStore,
  BorderLayoutWidget,
  CheckboxLabelWidget,
  IconWidget,
  ioc,
  LoadingPanelWidget,
  MetaBarWidget,
  MultiSelectTableWidget,
  PANEL_CONTENT_PADDING,
  PanelButtonWidget,
  PanelDropdownWidget,
  PanelPlaceholderWidget,
  ScrollableDivCss,
  styled,
  TableButtonWidget,
  TableColumn,
  TableRow,
  useDisplayDateOptions
} from '@journeyapps/reactor-mod';
import type { AbstractConnection } from '../../core/AbstractConnection';
import { UserSession } from '../../core/UserSession';
import { showSessionMenu } from './showSessionMenu';
import { ElevatedPanelWidget } from '../_shared/ElevatedPanelWidget';
import type { UserSessionsPanelModel } from './UserSessionsPanelFactory';

export const UserSessionsPanelWidget = observer(({ model }: { model: UserSessionsPanelModel }) => {
  const userId = model.model?.id;
  return (
    <ElevatedPanelWidget connection={model.definition?.connection}>
      {(connection) => {
        if (!userId) return <PanelPlaceholderWidget text="User unavailable" icon="user" center />;
        return <UserSessions key={userId} connection={connection} userId={userId} />;
      }}
    </ElevatedPanelWidget>
  );
});

const groupings = [
  { key: 'none', title: 'No grouping' },
  { key: 'platform', title: 'OS' },
  { key: 'container', title: 'Container' },
  { key: 'runtime', title: 'Runtime' }
];

const enrolledState = 'ENROLLED';

function UserSessions({ connection, userId }: { connection: AbstractConnection; userId: string }) {
  const [grouping, setGrouping] = React.useState(groupings[0]);
  const [hideInactive, setHideInactive] = React.useState(false);
  const [relativeDates, setRelativeDates] = React.useState(false);
  const [user, setUser] = React.useState<V4SessionUser>();
  const [failed, setFailed] = React.useState(false);
  const [revision, refresh] = React.useReducer((value: number) => value + 1, 0);

  React.useEffect(() => {
    let active = true;
    setUser(undefined);
    setFailed(false);
    async function load() {
      const result = await connection.getSessionsClient().getUser({ user_id: userId });
      if (active) setUser(result);
    }
    void load().catch(() => {
      if (active) setFailed(true);
    });
    return () => {
      active = false;
    };
  }, [connection, userId, revision]);

  React.useEffect(() => {
    let batching = false;
    let changed = false;
    const stopBatch = ioc.get(BatchStore).registerListener({
      willFireBatchActions: () => {
        batching = true;
      },
      finishedFiringBatchActions: () => {
        batching = false;
        if (changed) refresh();
        changed = false;
      }
    });
    const stopConnection = connection.registerListener({
      sessionsChanged: (id) => {
        if (id !== userId) return;
        if (batching) changed = true;
        else refresh();
      }
    });
    return () => {
      stopBatch();
      stopConnection();
    };
  }, [connection, userId]);

  const loading = !user && !failed;
  const sessions = user?.sessions ?? [];
  const visibleSessions = hideInactive ? sessions.filter((session) => session.state === enrolledState) : sessions;
  return (
    <BorderLayoutWidget
      top={
        <S.Toolbar>
          <MetaBarWidget
            meta={[
              { label: 'User ID', value: userId },
              user && { label: 'Sessions', value: String(visibleSessions.length) },
              user?.locked && { label: 'User', value: 'Locked' }
            ]}
          />
          <PanelDropdownWidget
            label={grouping.key === 'none' ? 'Group by' : `Group by ${grouping.title}`}
            items={groupings}
            selected={grouping.key}
            onChange={setGrouping}
          />
          <PanelButtonWidget icon="rotate" label="Refresh" disabled={loading} action={async () => refresh()} />
          <S.DisplayOptions>
            <CheckboxLabelWidget label="Hide inactive sessions" checked={hideInactive} onChange={setHideInactive} />
            <CheckboxLabelWidget label="Relative dates" checked={relativeDates} onChange={setRelativeDates} />
          </S.DisplayOptions>
        </S.Toolbar>
      }
    >
      <LoadingPanelWidget loading={loading}>
        {() => {
          if (failed)
            return (
              <PanelPlaceholderWidget
                icon="triangle-exclamation"
                text="Could not load sessions. Check that the user exists and you have session read access."
                center
              />
            );
          if (!sessions.length)
            return <PanelPlaceholderWidget icon="desktop" text="No sessions for this user." center />;
          if (!visibleSessions.length)
            return <PanelPlaceholderWidget icon="desktop" text="No active sessions for this user." center />;
          return (
            <S.List>
              <SessionsTable
                sessions={visibleSessions.map((session) => new UserSession({ connection, userId, session }))}
                grouping={grouping.key}
                relativeDates={relativeDates}
              />
            </S.List>
          );
        }}
      </LoadingPanelWidget>
    </BorderLayoutWidget>
  );
}

const platforms = new Map([
  ['ANDROID', { name: 'Android', icon: faAndroid, color: '#3ddc84' }],
  ['CHROME', { name: 'Chrome', icon: faChrome, color: '#ff786b' }],
  ['IOS', { name: 'iOS', icon: faApple, color: '#bf9bff' }],
  ['LINUX', { name: 'Linux', icon: faLinux, color: '#f6c344' }],
  ['MACOS', { name: 'macOS', icon: faApple, color: '#c4cedb' }],
  ['WINDOWS', { name: 'Windows', icon: faWindows, color: '#46b8ff' }]
]);

function Platform({ value }: { value: string }) {
  const platform = platforms.get(value);
  return (
    <S.Platform>
      {platform ? (
        <FontAwesomeIcon icon={platform.icon} color={platform.color} fixedWidth />
      ) : (
        <IconWidget icon="desktop" />
      )}
      {platform?.name || value}
    </S.Platform>
  );
}

const columns = [
  { key: 'label', display: 'Device' },
  { key: 'state', display: 'State' },
  { key: 'platform', display: 'Platform', accessor: (value: string) => <Platform value={value} /> },
  { key: 'last_connected_at', display: 'Last connected' },
  { key: 'last_full_sync', display: 'Last full sync' },
  { key: 'last_authenticated_at', display: 'Last authenticated' },
  { key: 'created_at', display: 'Created' },
  { key: 'signed_out_at', display: 'Signed out' },
  { key: 'container', display: 'Container' },
  { key: 'runtime', display: 'Runtime' },
  { key: 'bundle_id', display: 'Bundle ID' },
  { key: 'device_id', display: 'Device ID' },
  { key: 'id', display: 'Session ID' },
  { key: 'enrollment_link_id', display: 'Enrollment link ID' }
].map((column: TableColumn) => ({
  ...column,
  noWrap: true,
  accessor: (value: string, row: TableRow) => {
    if (!value) return '';
    const content = column.accessor?.(value, row) ?? value;
    if (row.cells.state === enrolledState) return content;
    return <S.Inactive>{content}</S.Inactive>;
  }
}));

interface SessionsTableProps {
  sessions: UserSession[];
  grouping: string;
  relativeDates: boolean;
}

function SessionsTable({ sessions, grouping, relativeDates }: SessionsTableProps) {
  const [selected, setSelected] = React.useState<string[]>([]);
  const display = useDisplayDateOptions();
  const [, updateDates] = React.useReducer((tick: number) => tick + 1, 0);
  React.useEffect(() => {
    if (!relativeDates) return;
    const timer = setInterval(updateDates, 60_000);
    return () => clearInterval(timer);
  }, [relativeDates]);

  const date = (value: string | null) => {
    if (!value) return '';
    if (relativeDates) return toRelative(value);
    return displayDateTime({ ...display, date: value });
  };
  const rows = sessions.map((entity) => {
    const { session } = entity.options;
    const cells = {
      label: session.label,
      state: session.state,
      platform: session.container.platform,
      last_connected_at: date(session.last_connected_at),
      last_full_sync: date(session.sync_status.last_full_sync),
      last_authenticated_at: date(session.last_authenticated_at),
      created_at: date(session.created_at),
      signed_out_at: date(session.signed_out_at),
      container: session.container.version,
      runtime: session.runtime.version,
      bundle_id: session.container.bundle_id,
      device_id: session.device.id,
      id: session.id,
      enrollment_link_id: session.enrollment_link_id?.toHexString()
    };
    let groupKey: string;
    if (grouping === 'platform') groupKey = cells.platform || 'Unknown OS';
    if (grouping === 'container' || grouping === 'runtime') groupKey = cells[grouping] || 'Unknown version';
    const lastConnected = Date.parse(session.last_connected_at);
    return { entity, key: session.id, groupKey, cells, lastConnected };
  });
  // Keep range selection in display order, independent of how dates are formatted.
  const collator = new Intl.Collator(undefined, { numeric: true });
  rows.sort((a, b) => {
    if (a.groupKey !== b.groupKey) return collator.compare(a.groupKey, b.groupKey);
    if (Number.isNaN(a.lastConnected)) return Number.isNaN(b.lastConnected) ? 0 : 1;
    if (Number.isNaN(b.lastConnected)) return -1;
    return b.lastConnected - a.lastConnected;
  });
  const targets = rows.filter((row) => selected.includes(row.key)).map((row) => row.entity);
  const headers: TableColumn[] = columns.filter((column) => column.key !== grouping);
  headers.push({
    key: 'sector:actions',
    display: 'Actions',
    shrink: true,
    accessor: (_cell, row: (typeof rows)[number]) => (
      <TableButtonWidget
        icon="ellipsis"
        tooltip="Session actions"
        action={async (position) => showSessionMenu(row.entity, targets, position)}
      />
    )
  });
  return (
    <MultiSelectTableWidget
      rows={rows}
      columns={headers}
      renderGroup={({ groupKey, rows }) => ({
        children: (
          <S.Platform>
            {grouping === 'platform' ? <Platform value={groupKey} /> : groupKey} ({rows.length})
          </S.Platform>
        )
      })}
      onContextMenu={({ row, position }) => showSessionMenu(row.entity, targets, position)}
      selectedRowKeys={selected}
      onSelectionChange={({ rowKeys }) => setSelected(rowKeys)}
    />
  );
}

namespace S {
  export const Platform = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 7px;
  `;

  export const Inactive = styled.span`
    opacity: 0.6;
  `;

  export const Toolbar = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    padding: 10px;
    background: ${(p) => p.theme.panels.titleBackground};
  `;

  export const DisplayOptions = styled.div`
    margin-left: auto;
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 10px;
  `;

  export const List = styled.div`
    height: 100%;
    box-sizing: border-box;
    min-width: 0;
    padding: ${PANEL_CONTENT_PADDING}px;
    overflow: auto;
    ${ScrollableDivCss};
  `;
}
