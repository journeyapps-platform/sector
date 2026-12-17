import { ObjectId } from 'bson';
import { WebhookHealth, WebhookLogDetail } from '@ja-platform/sdk-backend-v4';
import * as React from 'react';
import { WebhookInvocationPanelModel } from './WebhookInvocationPanelFactory';
import { ElevatedPanelWidget } from '../_shared/ElevatedPanelWidget';
import { observer } from 'mobx-react';
import { AbstractConnection } from '../../core/AbstractConnection';
import {
  CardWidget,
  LoadingPanelWidget,
  StatusCardState,
  StatusCardWidget,
  PanelPlaceholderWidget,
  styled,
  useDisplayDateOptions
} from '@journeyapps/reactor-mod';
import { displayDateTime } from '@journeyapps/reactor-lib-utils';
import { SimpleEditorWidget } from '@journeyapps/reactor-mod-editor';

export interface WebhookInvocationPanelWidgetProps {
  model: WebhookInvocationPanelModel;
}

export const WebhookInvocationPanelWidget: React.FC<WebhookInvocationPanelWidgetProps> = observer((props) => {
  return (
    <ElevatedPanelWidget connection={props.model.connection}>
      {(connection) => {
        return <WebhookInvocationPanelInnerWidget connection={connection} panel_model={props.model} />;
      }}
    </ElevatedPanelWidget>
  );
});

export interface WebhookInvocationPanelInnerWidgetProps {
  connection: AbstractConnection;
  panel_model: WebhookInvocationPanelModel;
}

export const WebhookInvocationPanelInnerWidget: React.FC<WebhookInvocationPanelInnerWidgetProps> = observer((props) => {
  const display = useDisplayDateOptions();
  const { webhook_name, log_id } = props.panel_model;
  const [log, setLog] = React.useState<WebhookLogDetail>();
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    if (!webhook_name || !log_id) {
      return;
    }
    let active = true;
    setLog(undefined);
    setFailed(false);
    async function load() {
      const result = await props.connection.getWebhooksClient().webhookLogDetail({
        event_name: webhook_name,
        changelog_id: new ObjectId(log_id)
      });
      if (active) setLog(result.log);
    }
    void load().catch(() => {
      if (active) setFailed(true);
    });
    return () => {
      active = false;
    };
  }, [props.connection, webhook_name, log_id]);

  if (failed || log === null) {
    return (
      <PanelPlaceholderWidget
        text="Webhook invocation unavailable. Check your access or log retention."
        icon="triangle-exclamation"
        center
      />
    );
  }

  return (
    <LoadingPanelWidget loading={log === undefined}>
      {() => {
        return (
          <>
            {log.attempts.map((a) => {
              let status = StatusCardState.NA;
              if (a.health === WebhookHealth.OK) {
                status = StatusCardState.COMPLETE;
              }
              if (a.health === WebhookHealth.DANGER) {
                status = StatusCardState.FAILED;
              }

              return (
                <StatusCardWidget
                  key={a.number}
                  status={status}
                  label={{
                    label: `Attempt: ${a._id}`,
                    openDefault: true
                  }}
                  meta={[
                    {
                      label: 'ID',
                      value: a._id?.toHexString()
                    },
                    {
                      label: 'Created at',
                      value: displayDateTime({
                        ...display,
                        date: a.created_at
                      })
                    }
                  ]}
                >
                  {() => {
                    return (
                      <S.Container>
                        <CardWidget
                          title="Request"
                          sections={[
                            {
                              key: 'request',
                              content: () => {
                                if (!a.request?.parsed_body) {
                                  return null;
                                }
                                return (
                                  <SimpleEditorWidget
                                    path={`/invocation/request/${a._id}.json`}
                                    lang="json"
                                    text={JSON.stringify(a.request.parsed_body, null, 2)}
                                  />
                                );
                              }
                            }
                          ]}
                        />
                        <CardWidget
                          title="Response"
                          sections={[
                            {
                              key: 'request',
                              content: () => {
                                if (!a.response?.parsed_body) {
                                  return null;
                                }
                                return (
                                  <SimpleEditorWidget
                                    path={`/invocation/response/${a._id}.json`}
                                    lang="json"
                                    text={JSON.stringify(a.response.parsed_body, null, 2)}
                                  />
                                );
                              }
                            }
                          ]}
                        />
                      </S.Container>
                    );
                  }}
                </StatusCardWidget>
              );
            })}
          </>
        );
      }}
    </LoadingPanelWidget>
  );
});

namespace S {
  export const Container = styled.div`
    width: 100%;
    display: flex;
    flex-direction: column;
    row-gap: 5px;
  `;
}
