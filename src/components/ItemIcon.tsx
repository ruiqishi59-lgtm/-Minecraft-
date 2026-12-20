import React, { useMemo } from 'react';
import { InventoryItem } from '../types';
import { getItemIconDataUrl } from '../game/itemIconRenderer';
import { textureManager } from '../game/textures';

interface ItemIconProps {
  item: Omit<InventoryItem, 'count'> & { count?: number };
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<'xs' | 'sm' | 'md' | 'lg', string> = {
  xs: 'h-5 w-5',
  sm: 'h-6 w-6',
  md: 'h-7 w-7 sm:h-8 sm:w-8',
  lg: 'h-10 w-10 sm:h-11 sm:w-11'
};

export const ItemIcon: React.FC<ItemIconProps> = React.memo(
  ({ item, size = 'md', className = '' }) => {
    const texVersion = textureManager.textureVersion;
    const src = useMemo(
      () => getItemIconDataUrl(item),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [item.id, item.blockType, item.type, item.iconColor, item.eggSecondaryColor, texVersion]
    );

    return (
      <img
        src={src}
        alt={item.name}
        draggable={false}
        className={`pointer-events-none select-none object-contain [image-rendering:pixelated] drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)] ${SIZE_CLASSES[size]} ${className}`}
      />
    );
  }
);

ItemIcon.displayName = 'ItemIcon';
