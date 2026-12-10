import * as React from 'react';
import {
  ActionSource,
  PanelButtonMode,
  PanelButtonWidget,
  SearchWidget,
  SearchWidgetDesign,
  styled
} from '@journeyapps/reactor-mod';
import { observer } from 'mobx-react';
import { CreateModelAction } from '../../actions/schema-definitions/CreateModelAction';
import { SearchModelAction } from '../../actions/schema-definitions/SearchModelAction';
import { SimpleQuery } from '../../core/query/query-simple/SimpleQuery';
import { SearchQuery } from '../../core/query/SearchQuery';
import type { QueryPanelModel } from './QueryPanelFactory';

export const ModelToolbarWidget = observer(
  ({ panel, query }: { panel: QueryPanelModel; query: SimpleQuery | SearchQuery }) => {
    const initialTerm = query instanceof SearchQuery ? query.term : '';
    const [term, setTerm] = React.useState(initialTerm);
    return (
      <S.Toolbar role="toolbar" aria-label="Model actions">
        {query instanceof SimpleQuery &&
          CreateModelAction.get().renderAsButton(
            (button) => (
              <PanelButtonWidget
                {...button}
                label={`Create ${query.definition.definition.label}`}
                mode={PanelButtonMode.PRIMARY}
              />
            ),
            { targetEntity: query.definition, sourcePanel: panel }
          )}
        <form
          role="search"
          aria-label="Search model"
          title="Press Enter to search all fields"
          onSubmit={(event) => {
            event.preventDefault();
            if (term.trim()) {
              void SearchModelAction.get().fireAction({
                source: ActionSource.BUTTON,
                targetEntity: query.definition,
                panel,
                term: term.trim()
              });
            }
          }}
        >
          <SearchWidget
            design={SearchWidgetDesign.FORM}
            search={term}
            searchChanged={(value) => setTerm(value ?? '')}
          />
        </form>
        {query instanceof SearchQuery && query.notice && <span role="status">{query.notice}</span>}
      </S.Toolbar>
    );
  }
);

namespace S {
  export const Toolbar = styled.div`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    padding: 5px;
  `;
}
