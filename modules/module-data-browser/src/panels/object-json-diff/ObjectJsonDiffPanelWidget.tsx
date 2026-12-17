import * as React from 'react';
import { LoadingPanelWidget, styled } from '@journeyapps/reactor-mod';
import { DualEditorWidget } from '@journeyapps/reactor-mod-editor';
import { observer } from 'mobx-react';
import { ObjectJsonDiffPanelModel } from './ObjectJsonDiffPanelModel';
import { SchemaModelObject } from '../../core/SchemaModelObject';

function formatObject(data: SchemaModelObject['data']) {
  return JSON.stringify(
    data,
    (_key, value) => {
      if (!value || typeof value !== 'object' || Array.isArray(value)) {
        return value;
      }
      return Object.fromEntries(
        Object.keys(value)
          .sort()
          .map((key) => [key, value[key]])
      );
    },
    2
  );
}

const Header = styled.span`
  color: ${(p) => p.theme.text.primary};
  padding: 5px;
`;

function objectHeader(object: SchemaModelObject) {
  return (
    <Header>
      {object.data.display || object.definition.definition.label}: {object.id}
    </Header>
  );
}

export const ObjectJsonDiffPanelWidget = observer(({ model }: { model: ObjectJsonDiffPanelModel }) => (
  <LoadingPanelWidget loading={model.loading}>
    {() => {
      if (!model.left?.data || !model.right?.data) {
        return <Header>One of the objects is unavailable.</Header>;
      }
      return (
        <DualEditorWidget
          language="json"
          original={formatObject(model.left.data)}
          value={formatObject(model.right.data)}
          options={{ readOnly: true, originalEditable: false }}
          getLeftHeaderContent={() => objectHeader(model.left)}
          getRightHeaderContent={() => objectHeader(model.right)}
        />
      );
    }}
  </LoadingPanelWidget>
));
