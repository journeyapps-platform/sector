import * as React from 'react';
import { PanelButtonMode, PanelButtonWidget, styled, SurfaceWidget } from '@journeyapps/reactor-mod';

interface FieldChipWidgetProps {
  children: React.ReactNode;
  removeTooltip: string;
  onRemove: () => void | Promise<void>;
  onContextMenu: React.MouseEventHandler<HTMLDivElement>;
  selected?: boolean;
}

export function FieldChipWidget({ children, removeTooltip, onRemove, onContextMenu, selected }: FieldChipWidgetProps) {
  return (
    <S.Chip selected={selected} onContextMenu={onContextMenu}>
      {children}
      <S.CloseButton mode={PanelButtonMode.LINK} icon="close" tooltip={removeTooltip} action={async () => onRemove()} />
    </S.Chip>
  );
}

namespace S {
  export const Chip = styled(SurfaceWidget)`
    display: flex;
    align-items: center;
    padding: 0 3px;
  `;

  export const CloseButton = styled(PanelButtonWidget)`
    padding: 2px;
  `;
}
