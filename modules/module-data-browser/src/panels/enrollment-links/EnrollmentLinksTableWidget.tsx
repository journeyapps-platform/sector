import * as React from 'react';
import { EnrollmentLinkStatus, type V4EnrollmentLink } from '@ja-platform/sdk-backend-v4';
import { displayDateTime } from '@journeyapps/reactor-lib-utils';
import {
  MultiSelectTableWidget,
  PillWidget,
  TableButtonWidget,
  TableRowContextMenuEvent,
  useDisplayDateOptions,
  useTheme
} from '@journeyapps/reactor-mod';
import type { AbstractConnection } from '../../core/AbstractConnection';
import { EnrollmentLink } from '../../core/EnrollmentLink';
import { formatEnrollmentLinkToken } from '../../core/formatEnrollmentLinkToken';
import { DataBrowserEntities } from '../../entities';
import { showTableSelectionMenu } from '../_shared/showTableSelectionMenu';

function LinkStatus({ value }: { value: EnrollmentLinkStatus }) {
  const { status, text } = useTheme();
  switch (value) {
    case EnrollmentLinkStatus.ACTIVE:
      return <PillWidget label="Active" color={status.success} />;
    case EnrollmentLinkStatus.CONSUMED:
      return <PillWidget label="Consumed" color={status.loading} />;
    case EnrollmentLinkStatus.EXPIRED:
      return <PillWidget label="Expired" color={text.secondary} />;
    case EnrollmentLinkStatus.REVOKED:
      return <PillWidget label="Revoked" color={status.failed} />;
  }
}

interface EnrollmentLinksTableWidgetProps {
  links: V4EnrollmentLink[];
  connection: AbstractConnection;
  userId: string;
}

export function EnrollmentLinksTableWidget({ links, connection, userId }: EnrollmentLinksTableWidgetProps) {
  const [selected, setSelected] = React.useState<string[]>([]);
  const display = useDisplayDateOptions();
  const date = (value: string | null) => (value ? displayDateTime({ ...display, date: value }) : null);

  const rows = links.map((link) => ({
    key: link.id.toHexString(),
    entity: new EnrollmentLink({ connection, userId, link }),
    cells: {
      label: link.label ?? '',
      token: formatEnrollmentLinkToken(link.token_suffix),
      status: link.status,
      usage: `${link.usage_count ?? 'Unknown'} / ${link.max_enrollments ?? 'Unlimited'}`,
      expires: date(link.expires_at) || 'Never',
      created: date(link.created_at),
      lastUsed: date(link.last_used_at),
      device: link.bind_to_device ? link.bound_device_id || 'First device' : 'Off',
      ips: link.allowed_ips?.join(', ') || 'Any',
      revoked: date(link.revoked_at),
      id: link.id.toHexString()
    }
  }));
  const targets = rows.filter((row) => selected.includes(row.key)).map((row) => row.entity);

  function showMenu(entity: EnrollmentLink, position: TableRowContextMenuEvent['position']) {
    return showTableSelectionMenu(DataBrowserEntities.ENROLLMENT_LINK, 'enrollment links', entity, targets, position);
  }

  return (
    <MultiSelectTableWidget
      columns={[
        { key: 'label', display: 'Label', noWrap: true },
        { key: 'token', display: 'Token', noWrap: true },
        {
          key: 'status',
          display: 'Status',
          noWrap: true,
          accessor: (value: EnrollmentLinkStatus) => <LinkStatus value={value} />
        },
        { key: 'usage', display: 'Enrollments', noWrap: true },
        { key: 'expires', display: 'Expires', noWrap: true },
        { key: 'created', display: 'Created', noWrap: true },
        { key: 'lastUsed', display: 'Last used', noWrap: true },
        { key: 'device', display: 'Device binding', noWrap: true },
        { key: 'ips', display: 'Allowed IPs', noWrap: true },
        { key: 'revoked', display: 'Revoked', noWrap: true },
        { key: 'id', display: 'Link ID', noWrap: true },
        {
          key: 'sector:actions',
          display: 'Actions',
          shrink: true,
          accessor: (_cell, row: (typeof rows)[number]) => (
            <TableButtonWidget
              icon="ellipsis"
              tooltip="Enrollment link actions"
              action={async (position) => showMenu(row.entity, position)}
            />
          )
        }
      ]}
      rows={rows}
      selectedRowKeys={selected}
      onSelectionChange={({ rowKeys }) => setSelected(rowKeys)}
      onContextMenu={({ row, position }) => showMenu(row.entity, position)}
    />
  );
}
