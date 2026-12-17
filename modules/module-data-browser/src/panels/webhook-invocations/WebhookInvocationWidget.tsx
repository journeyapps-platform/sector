import * as React from 'react';
import {
  ioc,
  StatusCardState,
  StatusCardWidget,
  useDisplayDateOptions,
  WorkspaceStore
} from '@journeyapps/reactor-mod';
import { displayDateTime } from '@journeyapps/reactor-lib-utils';
import { V4WebhookLog, WebhookHealth } from '@ja-platform/sdk-backend-v4';
import { observer } from 'mobx-react';
import { WebhookInvocationPanelModel } from '../webhook-invocation/WebhookInvocationPanelFactory';
import { AbstractConnection } from '../../core/AbstractConnection';

export interface WebhookInvocationWidgetProps {
  invocation: V4WebhookLog;
  connection: AbstractConnection;
  className?: any;
}

export const WebhookInvocationWidget: React.FC<WebhookInvocationWidgetProps> = observer((props) => {
  const display = useDisplayDateOptions();

  let status = StatusCardState.NA;
  if (props.invocation.health === WebhookHealth.OK) {
    status = StatusCardState.COMPLETE;
  }
  if (props.invocation.health === WebhookHealth.DANGER) {
    status = StatusCardState.FAILED;
  }

  return (
    <div
      onClick={() => {
        ioc
          .get(WorkspaceStore)
          .addModel(
            new WebhookInvocationPanelModel(
              props.connection,
              props.invocation.event_name,
              props.invocation.changelog_id.toHexString()
            )
          );
      }}
    >
      <StatusCardWidget
        className={props.className}
        meta={[
          {
            label: 'ID',
            value: props.invocation._id.toHexString()
          },
          {
            label: 'Created at',
            value: displayDateTime({
              ...display,
              date: props.invocation.created_at
            })
          }
        ]}
        status={status}
        label={{
          label: props.invocation.changelog_id.toHexString(),
          openDefault: true
        }}
      />
    </div>
  );
});
