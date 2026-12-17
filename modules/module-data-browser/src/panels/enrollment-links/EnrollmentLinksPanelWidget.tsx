import * as React from 'react';
import * as _ from 'lodash';
import { observer } from 'mobx-react';
import { EnrollmentLinkStatus, type V4EnrollmentLink } from '@ja-platform/sdk-backend-v4';
import {
  BorderLayoutWidget,
  DialogStore2,
  ioc,
  LoadingPanelWidget,
  MetaBarWidget,
  PANEL_CONTENT_PADDING,
  PanelButtonMode,
  PanelButtonWidget,
  PanelDropdownWidget,
  PanelPlaceholderWidget,
  ScrollableDivCss,
  styled
} from '@journeyapps/reactor-mod';
import { RevokeEnrollmentLinkAction } from '../../actions/enrollment-links/RevokeEnrollmentLinkAction';
import type { AbstractConnection } from '../../core/AbstractConnection';
import { ElevatedPanelWidget } from '../_shared/ElevatedPanelWidget';
import { CreateEnrollmentLinkDialog } from './CreateEnrollmentLinkDialog';
import { EnrollmentLinkCreatedDialog } from './EnrollmentLinkCreatedDialog';
import type { EnrollmentLinksPanelModel } from './EnrollmentLinksPanelFactory';
import { EnrollmentLinksTableWidget } from './EnrollmentLinksTableWidget';

export const EnrollmentLinksPanelWidget = observer(({ model }: { model: EnrollmentLinksPanelModel }) => {
  const userId = model.model?.id;
  return (
    <ElevatedPanelWidget connection={model.definition?.connection}>
      {(connection) => {
        if (!userId) {
          return <PanelPlaceholderWidget text="User unavailable" icon="user" center />;
        }
        return <EnrollmentLinks key={userId} connection={connection} userId={userId} />;
      }}
    </ElevatedPanelWidget>
  );
});

const filters = [
  { key: EnrollmentLinkStatus.ACTIVE, title: 'Active' },
  { key: 'all' as const, title: 'All' },
  { key: EnrollmentLinkStatus.CONSUMED, title: 'Consumed' },
  { key: EnrollmentLinkStatus.EXPIRED, title: 'Expired' },
  { key: EnrollmentLinkStatus.REVOKED, title: 'Revoked' }
];

function EnrollmentLinks({ connection, userId }: { connection: AbstractConnection; userId: string }) {
  const [filter, setFilter] = React.useState(filters[0]);
  const [links, setLinks] = React.useState<V4EnrollmentLink[]>();
  const [failed, setFailed] = React.useState(false);
  const [revision, refresh] = React.useReducer((value: number) => value + 1, 0);

  const loadLinks = React.useCallback(async () => {
    const { objects } = await connection.getSessionsClient().listEnrollmentLinks({
      user_id: userId,
      status: filter.key
    });
    return objects;
  }, [connection, userId, filter.key]);

  const scheduleRefresh = React.useMemo(() => _.debounce(refresh, 300), [refresh]);

  React.useEffect(() => {
    let active = true;
    scheduleRefresh.cancel();
    setLinks(undefined);
    setFailed(false);
    void loadLinks().then(
      (objects) => {
        if (active) {
          setLinks(objects);
        }
      },
      () => {
        if (active) {
          setFailed(true);
        }
      }
    );
    return () => {
      active = false;
    };
  }, [loadLinks, revision, scheduleRefresh]);

  React.useEffect(() => {
    const stopListening = RevokeEnrollmentLinkAction.get().registerListener({
      didFire: ({ success, payload }) => {
        const target = payload.targetEntity?.options;
        if (success && target?.connection === connection && target.userId === userId) {
          scheduleRefresh();
        }
      }
    });
    return () => {
      stopListening();
      scheduleRefresh.cancel();
    };
  }, [connection, userId, scheduleRefresh]);

  async function createLink() {
    const dialogs = ioc.get(DialogStore2);
    const result = await dialogs.showDialog(new CreateEnrollmentLinkDialog({ connection, userId }));
    if (!result) {
      return;
    }
    if (filter === filters[0]) {
      refresh();
    } else {
      setFilter(filters[0]);
    }
    await dialogs.showDialog(new EnrollmentLinkCreatedDialog(result.link));
  }

  const loading = !links && !failed;
  return (
    <BorderLayoutWidget
      top={
        <S.Toolbar>
          <MetaBarWidget
            meta={[{ label: 'User ID', value: userId }, links && { label: 'Links', value: String(links.length) }]}
          />
          <PanelDropdownWidget
            label={`Status: ${filter.title}`}
            items={filters}
            selected={filter.key}
            onChange={({ key }) => setFilter(filters.find((item) => item.key === key))}
          />
          <PanelButtonWidget icon="rotate" label="Refresh" disabled={loading} action={async () => refresh()} />
          <PanelButtonWidget icon="plus" label="Create link" mode={PanelButtonMode.PRIMARY} action={createLink} />
        </S.Toolbar>
      }
    >
      <LoadingPanelWidget loading={loading}>
        {() => {
          if (failed) {
            return (
              <PanelPlaceholderWidget
                icon="triangle-exclamation"
                text="Could not load enrollment links. Check your enrollment link read access."
                center
              />
            );
          }
          if (!links?.length) {
            return (
              <PanelPlaceholderWidget
                icon="mobile-screen-button"
                text="No enrollment links match this filter."
                center
              />
            );
          }
          return (
            <S.List>
              <EnrollmentLinksTableWidget links={links} connection={connection} userId={userId} />
            </S.List>
          );
        }}
      </LoadingPanelWidget>
    </BorderLayoutWidget>
  );
}

namespace S {
  export const Toolbar = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    padding: 10px;
    background: ${(p) => p.theme.panels.titleBackground};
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
