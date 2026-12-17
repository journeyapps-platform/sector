import * as React from 'react';
import { useEffect, useState } from 'react';
import { WebhookInvocationsPanelModel } from './WebhookInvocationsPanelFactory';
import { ElevatedPanelWidget } from '../_shared/ElevatedPanelWidget';
import { observer } from 'mobx-react';
import {
  BorderLayoutWidget,
  DateRangeSelectorWidget,
  PANEL_CONTENT_PADDING,
  PanelPlaceholderWidget,
  ScrollableDivCss,
  styled
} from '@journeyapps/reactor-mod';
import { action } from 'mobx';
import { AbstractConnection } from '../../core/AbstractConnection';
import * as defs from '@ja-platform/sdk-backend-v4';
import { WebhookInvocationWidget } from './WebhookInvocationWidget';

export interface WebhookInvocationsPanelWidgetProps {
  model: WebhookInvocationsPanelModel;
}

export const WebhookInvocationsPanelWidget: React.FC<WebhookInvocationsPanelWidgetProps> = observer((props) => {
  return (
    <ElevatedPanelWidget connection={props.model.connection}>
      {(connection) => {
        return <WebhookInvocationsPanelInnerWidget connection={connection} panel_model={props.model} />;
      }}
    </ElevatedPanelWidget>
  );
});

export interface WebhookInvocationsPanelInnerWidgetProps {
  connection: AbstractConnection;
  panel_model: WebhookInvocationsPanelModel;
}

export const WebhookInvocationsPanelInnerWidget: React.FC<WebhookInvocationsPanelInnerWidgetProps> = observer(
  (props) => {
    const [collection, setCollection] = useState<defs.V4WebhookLog[]>();

    const [failed, setFailed] = useState(false);
    const { webhook_name, start, end } = props.panel_model;
    useEffect(() => {
      if (!webhook_name) {
        return;
      }
      let active = true;
      setFailed(false);
      setCollection(undefined);
      props.connection
        .getWebhooksClient()
        .webhookLogs({
          after: start.toISOString(),
          before: end.toISOString(),
          event_name: webhook_name
        })
        .then((logs) => {
          if (active) setCollection(logs);
        })
        .catch(() => {
          if (active) setFailed(true);
        });
      return () => {
        active = false;
      };
    }, [props.connection, webhook_name, start, end]);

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
        <S.Content>
          {failed && (
            <PanelPlaceholderWidget
              text="Could not load webhook invocations. Check your access or narrow the date range."
              icon="triangle-exclamation"
              center
            />
          )}
          {!failed && !collection && <PanelPlaceholderWidget text="Loading invocations…" icon="clock" center />}
          {collection?.length === 0 && (
            <PanelPlaceholderWidget text="No invocations in this date range." icon="globe" center />
          )}
          {collection?.map((i) => {
            return <S.Invocation key={i._id.toHexString()} invocation={i} connection={props.connection} />;
          })}
        </S.Content>
      </BorderLayoutWidget>
    );
  }
);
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

  export const Invocation = styled(WebhookInvocationWidget)`
    margin-bottom: 2px;
  `;

  export const Content = styled.div`
    padding: ${PANEL_CONTENT_PADDING}px;
    height: 100%;
    overflow: auto;
    ${ScrollableDivCss};
  `;
}
