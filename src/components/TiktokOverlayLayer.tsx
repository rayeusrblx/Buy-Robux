import React, { useRef, useState } from 'react';
import { MoveDiagonal2, X } from 'lucide-react';

export type TiktokOverlayType = 'outlined-text' | 'box-text' | 'image';

export interface TiktokOverlayItem {
  id: string;
  type: TiktokOverlayType;
  text?: string;
  imageUrl?: string;
  x: number;
  y: number;
  fontSize: number;
  width: number;
}

interface TiktokOverlayLayerProps {
  items: TiktokOverlayItem[];
  locked: boolean;
  onUpdateItem: (id: string, patch: Partial<TiktokOverlayItem>) => void;
  onRemoveItem: (id: string) => void;
}

interface DragState {
  id: string;
  mode: 'move' | 'resize';
  startClientX: number;
  startClientY: number;
  originX: number;
  originY: number;
  originWidth: number;
  originFontSize: number;
  type: TiktokOverlayType;
}

export function TiktokOverlayLayer({
  items,
  locked,
  onUpdateItem,
  onRemoveItem,
}: TiktokOverlayLayerProps) {
  const dragRef = useRef<DragState | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  if (items.length === 0) return null;

  const handlePointerDownMove = (
    e: React.PointerEvent<HTMLDivElement>,
    item: TiktokOverlayItem
  ) => {
    if (locked) return;
    if ((e.target as HTMLElement).closest('button, [data-resize-handle="true"]')) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    setActiveId(item.id);
    dragRef.current = {
      id: item.id,
      mode: 'move',
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: item.x,
      originY: item.y,
      originWidth: item.width,
      originFontSize: item.fontSize,
      type: item.type,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerDownResize = (
    e: React.PointerEvent<HTMLDivElement>,
    item: TiktokOverlayItem
  ) => {
    if (locked) return;
    e.preventDefault();
    e.stopPropagation();
    setActiveId(item.id);
    dragRef.current = {
      id: item.id,
      mode: 'resize',
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: item.x,
      originY: item.y,
      originWidth: item.width,
      originFontSize: item.fontSize,
      type: item.type,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || locked) return;
    e.preventDefault();
    const dx = e.clientX - drag.startClientX;
    const dy = e.clientY - drag.startClientY;

    if (drag.mode === 'move') {
      const nextX = Math.max(0, Math.min(window.innerWidth - 40, drag.originX + dx));
      const nextY = Math.max(0, Math.min(window.innerHeight - 32, drag.originY + dy));
      onUpdateItem(drag.id, { x: Math.round(nextX), y: Math.round(nextY) });
      return;
    }

    if (drag.type === 'image') {
      const nextWidth = Math.max(48, Math.min(720, Math.round(drag.originWidth + dx)));
      onUpdateItem(drag.id, { width: nextWidth });
    } else if (drag.type === 'box-text') {
      const nextWidth = Math.max(120, Math.min(560, Math.round(drag.originWidth + dx)));
      const scale = nextWidth / Math.max(120, drag.originWidth);
      const nextFontSize = Math.max(12, Math.min(56, Math.round(drag.originFontSize * scale)));
      onUpdateItem(drag.id, { width: nextWidth, fontSize: nextFontSize });
    } else {
      const delta = (dx + dy) * 0.16;
      const nextFontSize = Math.max(14, Math.min(110, Math.round(drag.originFontSize + delta)));
      onUpdateItem(drag.id, { fontSize: nextFontSize });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current) {
      dragRef.current = null;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture was already released
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-[52] pointer-events-none overflow-hidden"
      aria-label="TikTok overlays"
    >
      {items.map((item) => {
        const isActive = !locked && activeId === item.id;
        return (
          <div
            key={item.id}
            style={{
              left: `${item.x}px`,
              top: `${item.y}px`,
              width: item.type === 'outlined-text' ? 'max-content' : `${item.width}px`,
              maxWidth: '92vw',
              touchAction: locked ? 'auto' : 'none',
            }}
            onPointerDown={(e) => handlePointerDownMove(e, item)}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`absolute select-none ${
              locked
                ? 'pointer-events-none'
                : `pointer-events-auto cursor-move group ${
                    isActive
                      ? 'ring-2 ring-dashed ring-[#335FFF] rounded-[10px]'
                      : 'hover:ring-1 hover:ring-dashed hover:ring-white/80 rounded-[10px]'
                  }`
            }`}
          >
            {item.type === 'outlined-text' && (
              <div
                style={{
                  fontSize: `${item.fontSize}px`,
                  WebkitTextStroke: `${Math.max(2, Math.round(item.fontSize * 0.14))}px #000000`,
                  paintOrder: 'stroke fill',
                }}
                className="font-extrabold text-white leading-[1.12] tracking-[-0.015em] px-2 py-1 whitespace-pre-wrap break-words text-center drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)]"
              >
                {item.text || 'Text'}
              </div>
            )}

            {item.type === 'box-text' && (
              <div
                style={{ fontSize: `${item.fontSize}px` }}
                className="w-full rounded-[10px] bg-black/60 backdrop-blur-[2px] text-white font-bold leading-[1.2] px-4 py-2.5 text-center whitespace-pre-wrap break-words shadow-[0_4px_14px_rgba(0,0,0,0.28)]"
              >
                {item.text || 'Text'}
              </div>
            )}

            {item.type === 'image' && item.imageUrl && (
              <img
                src={item.imageUrl}
                alt="TikTok overlay"
                draggable={false}
                className="w-full h-auto block rounded-[6px] select-none pointer-events-none"
              />
            )}

            {/* Edit Controls (hidden completely when Locked) */}
            {!locked && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveItem(item.id);
                  }}
                  aria-label="Remove overlay"
                  title="Remove"
                  className="absolute -top-3 -right-3 w-[22px] h-[22px] rounded-full bg-[#EF4444] hover:bg-[#DC2626] text-white flex items-center justify-center shadow-md opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                >
                  <X className="w-[13px] h-[13px]" strokeWidth={2.8} />
                </button>

                <div
                  data-resize-handle="true"
                  onPointerDown={(e) => handlePointerDownResize(e, item)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  title="Drag to resize"
                  aria-label="Resize overlay"
                  className="absolute -bottom-3 -right-3 w-[24px] h-[24px] rounded-full bg-[#2558FF] hover:bg-[#1E4BE0] text-white flex items-center justify-center shadow-md cursor-nwse-resize opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                >
                  <MoveDiagonal2 className="w-[13px] h-[13px]" strokeWidth={2.5} />
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
