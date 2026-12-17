import * as React from 'react';
import { useEffect, useState } from 'react';
import { observer } from 'mobx-react';
import {
  BorderLayoutWidget,
  ioc,
  LoadingPanelWidget,
  MetaBarWidget,
  PANEL_CONTENT_PADDING,
  PanelButtonWidget,
  PanelButtonMode,
  ScrollableDivCss,
  System,
  styled,
  theme,
  ThemeStore
} from '@journeyapps/reactor-mod';
import { SchemaModelForm } from '../../forms/SchemaModelForm';
import { BrowseUserSessionsAction } from '../../actions/schema-model/BrowseUserSessionsAction';
import { ViewUserEnrollmentAction } from '../../actions/schema-model/ViewUserEnrollmentAction';
import { ModelPanelModel } from './ModelPanelFactory';

export interface QueryPanelWidgetProps {
  model: ModelPanelModel;
}

namespace S {
  export const Toolbar = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    padding: 5px;
    background: ${(p) => p.theme.panels.trayBackground};
  `;

  export const Container = styled.div`
    overflow: auto;
    padding: ${PANEL_CONTENT_PADDING}px;
    ${ScrollableDivCss};
  `;

  export const ObjectDetails = styled.div`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 5px;
  `;

  export const Buttons = styled.div`
    display: flex;
    align-items: center;
    column-gap: 5px;
    padding: 5px;
  `;
}

export const ModelPanelWidget: React.FC<QueryPanelWidgetProps> = observer((props) => {
  const [form, setForm] = useState<SchemaModelForm>(null);
  const _theme = ioc.get(ThemeStore).getCurrentTheme(theme);

  useEffect(() => {
    if (!props.model.definition || !props.model.model) {
      return;
    }
    let _form = new SchemaModelForm({
      object: props.model.model,
      definition: props.model.definition
    });
    setForm(_form);
    return () => {
      _form.dispose();
    };
  }, [props.model.model, props.model.definition]);

  let top = null;
  const object = props.model.model;
  if (object) {
    top = (
      <S.Toolbar>
        <S.ObjectDetails>
          <MetaBarWidget meta={[{ label: 'ID', value: object.id }]} />
          {BrowseUserSessionsAction.get().renderAsButton(
            (button) => (
              <PanelButtonWidget {...button} label="Sessions" />
            ),
            { targetEntity: object }
          )}
          {ViewUserEnrollmentAction.get().renderAsButton(
            (button) => (
              <PanelButtonWidget {...button} label="Enrollment links" mode={PanelButtonMode.PRIMARY} />
            ),
            { targetEntity: object }
          )}
        </S.ObjectDetails>
        {object.model?.persisted && (
          <PanelButtonWidget
            icon="bars"
            tooltip="Object actions"
            mode={PanelButtonMode.LINK}
            action={(position) =>
              ioc.get(System).getDefinitionForEntity(object).showContextMenuForEntity(object, position)
            }
          />
        )}
      </S.Toolbar>
    );
  }

  return (
    <LoadingPanelWidget loading={!form}>
      {() => {
        return (
          <BorderLayoutWidget
            top={top}
            bottom={
              <S.Buttons>
                <PanelButtonWidget
                  disabled={props.model.model.patch.size === 0}
                  label="Save"
                  icon="save"
                  iconColor={_theme.status.success}
                  action={async () => {
                    await props.model.model.save();
                  }}
                />
                <PanelButtonWidget
                  disabled={props.model.model.patch.size === 0}
                  label="Discard edits"
                  icon="arrow-rotate-back"
                  action={() => {
                    props.model.model.clearEdits();
                  }}
                />
              </S.Buttons>
            }
          >
            <S.Container>{form.render()}</S.Container>
          </BorderLayoutWidget>
        );
      }}
    </LoadingPanelWidget>
  );
});
