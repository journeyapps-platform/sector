import { observable, observableRef, runInAction } from 'mobx';
import { SchemaModelDefinition } from '../SchemaModelDefinition';
import { ConnectionStore } from '../../stores/ConnectionStore';
import { AbstractQuery, QueryType } from './AbstractQuery';
import { AbstractQueryEncoded, AbstractSerializableQuery } from './AbstractSerializableQuery';
import { Page } from './Page';
import { buildSimpleQueryColumns } from './query-simple/SimpleQueryColumns';

export interface SearchQueryOptions {
  definition?: SchemaModelDefinition;
  term?: string;
}

export interface SearchQueryEncoded extends AbstractQueryEncoded<QueryType.SEARCH> {
  term: string;
}

export class SearchQuery extends AbstractSerializableQuery<SearchQueryEncoded> {
  static PAGE_SIZE = 30;

  @observableRef private accessor pages: Page[] = [];
  @observable accessor notice = '';
  private pending?: Promise<void>;
  private placeholder: Page;

  constructor(private options: SearchQueryOptions = {}) {
    super(QueryType.SEARCH, options.definition?.connection);
    this.placeholder = new Page({ definition: this.definition, index: 0 });
  }

  get definition() {
    return this.options.definition;
  }

  get term() {
    return this.options.term?.trim() || '';
  }

  get totalPages() {
    return this.pages.length;
  }

  getPage(index: number) {
    return this.pages[Math.min(index, this.pages.length - 1)] || this.placeholder;
  }

  getColumns() {
    return buildSimpleQueryColumns({ definition: this.definition, connection: this.connection });
  }

  getDirtyObjects() {
    return this.pages.flatMap((page) => page.getDirtyObjects());
  }

  getSimpleName() {
    return `Search: ${this.definition.definition.label} · ${this.term}`;
  }

  matches(other: AbstractQuery) {
    return (
      other instanceof SearchQuery &&
      this.connection.id === other.connection.id &&
      this.definition.key === other.definition.key &&
      this.term === other.term
    );
  }

  load() {
    if (!this.pending) {
      this.pending = this.fetchResults().finally(() => {
        this.pending = undefined;
      });
    }
    return this.pending;
  }

  private async fetchResults() {
    runInAction(() => {
      this.notice = '';
      this.placeholder.loading = true;
      this.pages = [];
    });
    try {
      if (!this.term) {
        return;
      }
      const { models, more } = await this.definition.searchPage(this.term);
      const pages: Page[] = [];
      for (let offset = 0; offset < models.length; offset += SearchQuery.PAGE_SIZE) {
        const page = new Page({ definition: this.definition, index: pages.length });
        page.models = models.slice(offset, offset + SearchQuery.PAGE_SIZE);
        page.loading = false;
        pages.push(page);
      }
      runInAction(() => {
        this.pages = pages;
        if (more) {
          this.notice = `Showing the first ${models.length} matches. Refine your search to narrow the results.`;
        }
      });
    } catch (error) {
      this.notice = `Search failed: ${error instanceof Error ? error.message : String(error)}`;
    } finally {
      this.placeholder.loading = false;
    }
  }

  serialize(): SearchQueryEncoded {
    return { ...super.serialize(), definition: this.definition.key, term: this.term };
  }

  async deserialize(store: ConnectionStore, data: SearchQueryEncoded) {
    await super.deserialize(store, data);
    this.options = {
      definition: await this.connection.waitForSchemaModelDefinitionByName(data.definition),
      term: data.term
    };
    this.placeholder = new Page({ definition: this.definition, index: 0 });
  }
}
