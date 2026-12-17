import * as React from 'react';
import * as _ from 'lodash';
import { observer } from 'mobx-react';
import { UserSessionState, type V4SessionUser } from '@ja-platform/sdk-backend-v4';
import {
  type ActionListener,
  BorderLayoutWidget,
  CheckboxLabelWidget,
  type EntityActionEvent,
  EntityButtonWidget,
  LoadingPanelWidget,
  MetaBarWidget,
  PANEL_CONTENT_PADDING,
  PanelButtonWidget,
  PanelDropdownWidget,
  PanelPlaceholderWidget,
  ScrollableDivCss,
  styled
} from '@journeyapps/reactor-mod';
import { LockSessionAction } from '../../actions/user-sessions/LockSessionAction';
import { WipeSessionAction } from '../../actions/user-sessions/WipeSessionAction';
import type { AbstractConnection } from '../../core/AbstractConnection';
import type { EnrollmentLink } from '../../core/EnrollmentLink';
import { DataBrowserEntities } from '../../entities';
import { UserSession } from '../../core/UserSession';
import { ElevatedPanelWidget } from '../_shared/ElevatedPanelWidget';
import type { UserSessionsPanelModel } from './UserSessionsPanelFactory';
import { UserSessionsTableWidget } from './UserSessionsTableWidget';

export const UserSessionsPanelWidget = observer(({ model }: { model: UserSessionsPanelModel }) => {
  const userId = model.model?.id;

  return (
    <ElevatedPanelWidget connection={model.definition?.connection}>
      {(connection) => {
        if (!userId) {
          return <PanelPlaceholderWidget text="User unavailable" icon="user" center />;
        }
        return <UserSessions key={userId} connection={connection} userId={userId} model={model} />;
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

interface UserSessionsProps {
  connection: AbstractConnection;
  userId: string;
  model: UserSessionsPanelModel;
}

const UserSessions = observer(function UserSessions({ connection, userId, model }: UserSessionsProps) {
  const enrollmentLinkId = model.enrollmentLink?.request.id.toHexString();
  const [grouping, setGrouping] = React.useState(groupings[0]);
  const [hideInactive, setHideInactive] = React.useState(false);
  const [relativeDates, setRelativeDates] = React.useState(false);
  const [user, setUser] = React.useState<V4SessionUser>();
  const [failed, setFailed] = React.useState(false);
  const [revision, refresh] = React.useReducer((value: number) => value + 1, 0);

  const loadUser = React.useCallback(async () => {
    return connection.getSessionsClient().getUser({ user_id: userId });
  }, [connection, userId]);

  const scheduleRefresh = React.useMemo(() => _.debounce(refresh, 300), [refresh]);

  React.useEffect(() => {
    let active = true;
    scheduleRefresh.cancel();
    setUser(undefined);
    setFailed(false);
    void loadUser().then(
      (result) => {
        if (active) {
          setUser(result);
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
  }, [loadUser, revision, scheduleRefresh]);

  React.useEffect(() => {
    const didFire: ActionListener<EntityActionEvent<UserSession>>['didFire'] = ({ success, payload }) => {
      const target = payload.targetEntity?.options;
      if (success && target?.connection === connection && target.userId === userId) {
        scheduleRefresh();
      }
    };
    const stopLock = LockSessionAction.get().registerListener({ didFire });
    const stopWipe = WipeSessionAction.get().registerListener({ didFire });
    return () => {
      stopLock();
      stopWipe();
      scheduleRefresh.cancel();
    };
  }, [connection, userId, scheduleRefresh]);

  const loading = !user && !failed;
  let sessions = user?.sessions ?? [];
  if (enrollmentLinkId) {
    sessions = sessions.filter((session) => session.enrollment_link_id?.toHexString() === enrollmentLinkId);
  }
  const visibleSessions = hideInactive
    ? sessions.filter((session) => session.state === UserSessionState.ENROLLED)
    : sessions;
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
          <EntityButtonWidget<EnrollmentLink>
            entityType={DataBrowserEntities.ENROLLMENT_LINK}
            parent={model.model}
            entity={model.enrollmentLink}
            showTypeLabel
            emptyMessage="All links"
            onChange={(link) => model.setEnrollmentLink(link)}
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
          if (failed) {
            return (
              <PanelPlaceholderWidget
                icon="triangle-exclamation"
                text="Could not load sessions. Check that the user exists and you have session read access."
                center
              />
            );
          }
          if (enrollmentLinkId && !sessions.length) {
            return (
              <PanelPlaceholderWidget
                icon="desktop"
                text="No sessions are associated with this enrollment link."
                center
              />
            );
          }
          if (!sessions.length) {
            return <PanelPlaceholderWidget icon="desktop" text="No sessions for this user." center />;
          }
          if (!visibleSessions.length) {
            return (
              <PanelPlaceholderWidget icon="desktop" text="No active sessions match the current filters." center />
            );
          }
          return (
            <S.List>
              <UserSessionsTableWidget
                key={enrollmentLinkId}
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
});

namespace S {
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
