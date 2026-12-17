import * as React from 'react';
import {
  ComboBoxStore2,
  MetadataWidget,
  SimpleComboBoxDirective,
  ioc,
  useDraggableRaw,
  useDroppableRaw
} from '@journeyapps/reactor-mod';
import { FieldChipWidget } from '../../_shared/FieldChipWidget';
import { SimpleQuerySort, SortDirection } from '../../../core/query/query-simple/SimpleQuery';

const SORT_DRAG_MIME = 'application/reactor-sort-field';

export interface SortChipWidgetProps {
  sort: SimpleQuerySort;
  label: string;
  onToggle: () => void;
  onRemove: () => void;
  onDropBefore: (field: string) => void;
}

export const SortChipWidget: React.FC<SortChipWidgetProps> = (props) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [hover, setHover] = React.useState(false);

  useDraggableRaw({
    forwardRef: ref,
    encode: () => {
      return {
        data: {
          [SORT_DRAG_MIME]: props.sort.field
        },
        icon: null
      };
    }
  });

  useDroppableRaw<{ [key: string]: string }>(
    {
      forwardRef: ref,
      accepts: (mimes) => mimes.includes(SORT_DRAG_MIME),
      dragover: () => {
        setHover(true);
      },
      dragexit: () => {
        setHover(false);
      },
      dropped: async ({ entities }) => {
        setHover(false);
        const sourceField = entities[SORT_DRAG_MIME];
        if (!sourceField || sourceField === props.sort.field) {
          return;
        }
        props.onDropBefore(sourceField);
      }
    },
    [props.sort.field]
  );

  const showContextMenu = async (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const directive = await ioc.get(ComboBoxStore2).show(
      new SimpleComboBoxDirective({
        title: props.label,
        event,
        items: [{ key: 'delete', title: 'Delete sort', icon: 'trash' }]
      })
    );
    if (directive.getSelectedItem()?.key === 'delete') {
      props.onRemove();
    }
  };

  return (
    <div ref={ref}>
      <FieldChipWidget
        selected={hover}
        onContextMenu={showContextMenu}
        removeTooltip={`Remove ${props.label} sort`}
        onRemove={props.onRemove}
      >
        <MetadataWidget
          onClick={props.onToggle}
          label={props.label}
          value={props.sort.direction === SortDirection.ASC ? 'ASC' : 'DESC'}
        />
      </FieldChipWidget>
    </div>
  );
};
