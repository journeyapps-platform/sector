import * as React from 'react';
import { V4AuditEvent, V4AuditEventDataUpdate, AuditEventOperation } from '@ja-platform/sdk-backend-v4';
import {
  CardWidget,
  ComboBoxStore2,
  ioc,
  MetaBarWidget,
  SimpleComboBoxDirective,
  StatusCardWidget,
  styled,
  useDisplayDateOptions
} from '@journeyapps/reactor-mod';
import { displayDateTime } from '@journeyapps/reactor-lib-utils';
import { DualEditorWidget } from '@journeyapps/reactor-mod-editor';
import { observer } from 'mobx-react';
import { useEffect, useRef, useState } from 'react';
import type { AuditLogsPanelModel } from './AuditLogsPanelFactory';

export interface AuditLogEventWidgetProps {
  model: AuditLogsPanelModel;
  event: V4AuditEvent;
  className?: any;
}

export const AuditLogEventWidget: React.FC<AuditLogEventWidgetProps> = observer((props) => {
  const display = useDisplayDateOptions();

  let children = null;
  if (props.event.data_updates?.length > 0) {
    children = () => {
      return (
        <>
          {props.event.data_updates?.map((u) => {
            return <DiffEditor delta={u} key={u.changed_id} />;
          })}
        </>
      );
    };
  }

  return (
    <StatusCardWidget
      className={props.className}
      meta={[
        {
          label: 'Actor',
          value: props.event.actor.name
        },
        {
          label: 'ID',
          value: props.event._id.toHexString()
        },
        {
          label: 'Created at',
          value: displayDateTime({
            ...display,
            date: props.event.created_at
          })
        }
      ]}
      showStatusIcon={false}
      label={{
        label: props.event.event_description || props.event.event_key,
        rightClick: async (event) => {
          const { actor, event_key, event_description } = props.event;
          const items = [
            { key: 'event_key', title: `Event type: ${event_description || event_key}` },
            { key: 'actor_type', title: `Actor type: ${actor.type}` }
          ];
          if (actor.name) {
            items.push({ key: 'actor_name', title: `Actor name starts with: ${actor.name}` });
          }
          const menu = await ioc
            .get(ComboBoxStore2)
            .show(new SimpleComboBoxDirective({ title: 'Filter by', event, items }));
          switch (menu.getSelectedItem()?.key) {
            case 'event_key':
              return props.model.setFilter('event_key', event_key);
            case 'actor_type':
              return props.model.setFilter('actor_type', actor.type);
            case 'actor_name':
              return props.model.setFilter('actor_name', actor.name);
          }
        },
        openDefault: true
      }}
      children={children}
    />
  );
});

export const DiffEditor: React.FC<{ delta: V4AuditEventDataUpdate }> = observer((props) => {
  let new_state = {};

  if (props.delta.operation === AuditEventOperation.CREATE) {
    new_state = props.delta.new_state;
  } else {
    for (let field in props.delta.reverse_delta) {
      new_state[field] = props.delta.new_state?.[field];
    }
  }
  const [height, setHeight] = useState(100);
  const disposeRef = useRef<{ dispose(): void }>(null);
  const display = useDisplayDateOptions();

  useEffect(() => {
    return () => {
      disposeRef.current?.dispose();
    };
  }, []);

  return (
    <S.Card
      className="audit-event-diff"
      title={props.delta.model}
      sections={[
        {
          key: 'Metadata',
          content: () => (
            <MetaBarWidget
              meta={[
                {
                  label: 'ID',
                  value: props.delta.changed_id
                },
                {
                  label: 'Operation',
                  value: props.delta.operation
                },
                {
                  label: 'Created at',
                  value: displayDateTime({
                    ...display,
                    date: props.delta.created_at
                  })
                }
              ]}
            />
          )
        },
        {
          key: 'Diff',
          content: () => {
            return (
              <S.Container height={height}>
                <DualEditorWidget
                  editorDidMount={(editor) => {
                    const compute = () => {
                      const info = editor.getOriginalEditor().getLayoutInfo();
                      const compact = info.viewportColumn === 1;

                      let ed1 = editor
                        .getOriginalEditor()
                        .getTopForLineNumber(editor.getModel().original.getLineCount());
                      let ed2 = editor
                        .getModifiedEditor()
                        .getTopForLineNumber(editor.getModel().modified.getLineCount());

                      if (compact) {
                        setHeight(ed1 + 40);
                      } else {
                        setHeight(Math.max(ed1, ed2) + 45);
                      }
                    };

                    disposeRef.current = editor.getOriginalEditor().onDidLayoutChange((e) => {
                      compute();
                    });
                    compute();
                    setTimeout(() => {
                      compute();
                    }, 100);
                  }}
                  options={{ compactMode: true, scrollBeyondLastLine: false, originalEditable: false, readOnly: true }}
                  original={JSON.stringify(props.delta.reverse_delta, null, 2)}
                  value={JSON.stringify(new_state, null, 2)}
                  getLeftHeaderContent={() => <S.Toolbar>Prev state</S.Toolbar>}
                  getRightHeaderContent={() => <S.Toolbar>New state</S.Toolbar>}
                />
              </S.Container>
            );
          }
        }
      ]}
    />
  );
});

namespace S {
  export const Card = styled(CardWidget)`
    width: 100%;
    overflow: hidden;

    /* Only the diff section should reach the card edges. */
    > :last-child {
      padding: 0;
      border-top: 0;
    }
  `;

  export const Container = styled.div<{ height: number }>`
    position: relative;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    height: ${(p) => p.height}px;
  `;

  export const Toolbar = styled.div`
    padding: 3px 8px;
    background: ${(p) => p.theme.panels.titleBackground};
    color: ${(p) => p.theme.text.primary};
    font-size: 13px;
    width: 100%;
  `;
}
