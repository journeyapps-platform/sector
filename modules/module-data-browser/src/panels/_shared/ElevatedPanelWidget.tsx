import * as React from 'react';
import { JSX } from 'react';
import { LoadingPanelWidget, PanelButtonWidget, PanelPlaceholderWidget } from '@journeyapps/reactor-mod';
import { AbstractConnection } from '../../core/AbstractConnection';
import { observer } from 'mobx-react';

export interface ElevatedPanelWidgetProps {
  connection?: AbstractConnection;
  children: (connection: AbstractConnection) => JSX.Element;
}

export const ElevatedPanelWidget: React.FC<ElevatedPanelWidgetProps> = observer((props) => {
  const action = props.connection?.elevationAction;
  return (
    <LoadingPanelWidget loading={props.connection == null}>
      {() => {
        if (action) {
          return (
            <PanelPlaceholderWidget text="Needs elevation" icon="lock" center={true}>
              {action.renderAsButton(
                (btn) => {
                  return <PanelButtonWidget {...btn} />;
                },
                { targetEntity: props.connection }
              )}
            </PanelPlaceholderWidget>
          );
        }

        return props.children(props.connection);
      }}
    </LoadingPanelWidget>
  );
});
