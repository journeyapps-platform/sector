import * as React from 'react';
import { faAndroid, faApple, faChrome, faLinux, faWindows } from '@fortawesome/free-brands-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { UserSessionState } from '@ja-platform/sdk-backend-v4';
import {
  displayDateTime,
  parseDateTypesToLuxon,
  type ReactorDateType,
  toRelative
} from '@journeyapps/reactor-lib-utils';
import {
  IconWidget,
  MultiSelectTableWidget,
  PillWidget,
  styled,
  TableButtonWidget,
  TableColumn,
  TableRow,
  useDisplayDateOptions,
  useTheme
} from '@journeyapps/reactor-mod';
import type { UserSession } from '../../core/UserSession';
import { showSessionMenu } from './showSessionMenu';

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

function SessionState({ value }: { value: UserSessionState }) {
  const { status, text } = useTheme();
  switch (value) {
    case UserSessionState.ENROLLED:
      return <PillWidget label="Enrolled" color={status.success} />;
    case UserSessionState.LOCKED:
      return <PillWidget label="Locked" color={status.failed} />;
    case UserSessionState.RESET:
      return <PillWidget label="Reset" color={status.failed} />;
    case UserSessionState.NEVER_ENROLLED:
      return <PillWidget label="Never enrolled" color={text.secondary} />;
    default:
      return <PillWidget label={value} color={text.secondary} />;
  }
}

const columns = [
  { key: 'label', display: 'Device' },
  {
    key: 'state',
    display: 'State',
    accessor: (value: UserSessionState) => <SessionState value={value} />
  },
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
    if (!value) {
      return null;
    }
    const content = column.accessor?.(value, row) ?? value;
    if (row.cells.state === UserSessionState.ENROLLED) {
      return content;
    }
    return <S.Inactive>{content}</S.Inactive>;
  }
}));

interface UserSessionsTableWidgetProps {
  sessions: UserSession[];
  grouping: string;
  relativeDates: boolean;
}

export function UserSessionsTableWidget({ sessions, grouping, relativeDates }: UserSessionsTableWidgetProps) {
  const [selected, setSelected] = React.useState<string[]>([]);
  const display = useDisplayDateOptions();
  const [, updateDates] = React.useReducer((tick: number) => tick + 1, 0);
  React.useEffect(() => {
    if (!relativeDates) {
      return;
    }
    const timer = setInterval(updateDates, 60_000);
    return () => clearInterval(timer);
  }, [relativeDates]);

  const date = (value: ReactorDateType | null) => {
    if (!value) {
      return null;
    }
    if (relativeDates) {
      return toRelative(value);
    }
    return displayDateTime({ ...display, date: value });
  };

  const rows = sessions.map((entity) => {
    const { session } = entity.options;
    const lastConnected = session.last_connected_at && parseDateTypesToLuxon(session.last_connected_at);
    const cells = {
      label: session.label,
      state: session.state,
      platform: session.container.platform,
      last_connected_at: date(lastConnected),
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
    if (grouping === 'platform') {
      groupKey = cells.platform || 'Unknown OS';
    }
    if (grouping === 'container' || grouping === 'runtime') {
      groupKey = cells[grouping] || 'Unknown version';
    }
    return {
      entity,
      key: session.id,
      groupKey,
      cells,
      lastConnected: lastConnected?.isValid ? lastConnected.toMillis() : Number.MIN_SAFE_INTEGER
    };
  });
  // Keep range selection in display order, independent of how dates are formatted.
  const collator = new Intl.Collator(undefined, { numeric: true });
  rows.sort((a, b) => {
    if (a.groupKey !== b.groupKey) {
      return collator.compare(a.groupKey, b.groupKey);
    }
    return b.lastConnected - a.lastConnected;
  });
  const targets = rows.filter((row) => selected.includes(row.key)).map((row) => row.entity);

  return (
    <MultiSelectTableWidget
      rows={rows}
      columns={[
        ...columns.filter((column) => column.key !== grouping),
        {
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
        }
      ]}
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
}
