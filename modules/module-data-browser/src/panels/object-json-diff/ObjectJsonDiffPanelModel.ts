import { ReactorPanelModel } from '@journeyapps/reactor-mod';
import { observable } from 'mobx';
import { SchemaModelObject } from '../../core/SchemaModelObject';

export class ObjectJsonDiffPanelModel extends ReactorPanelModel {
  static TYPE = 'databrowser/object-json-diff';

  @observable accessor left: SchemaModelObject;
  @observable accessor right: SchemaModelObject;

  constructor(left?: SchemaModelObject, right?: SchemaModelObject) {
    super(ObjectJsonDiffPanelModel.TYPE);
    this.left = left;
    this.right = right;
    this.setExpand(true, true);
  }

  encodeEntities() {
    return { left: this.left, right: this.right };
  }

  get loading() {
    return this.deserializing;
  }

  decodeEntities({ left, right }: ReturnType<this['encodeEntities']>) {
    this.left = left;
    this.right = right;
  }
}
