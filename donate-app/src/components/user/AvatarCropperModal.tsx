"use client";

import React, { useEffect, useRef, useState } from "react";
import { ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";

const VIEWPORT_SIZE = 280;
const OUTPUT_SIZE = 300;

export interface AvatarCropperModalProps {
  file: File | null;
  onCancel: () => void;
  onComplete: (croppedFiles: FileList) => void;
}

export default function AvatarCropperModal({
  file,
  onCancel,
  onComplete,
}: AvatarCropperModalProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, offsetX: 0, offsetY: 0 });
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!file) {
      setImageUrl(null);
      setNaturalSize(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setZoom(1);
    setOffset({ x: 0, y: 0 });

    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (!file || !imageUrl) return null;

  const baseScale = naturalSize
    ? Math.max(
        VIEWPORT_SIZE / naturalSize.width,
        VIEWPORT_SIZE / naturalSize.height
      )
    : 1;

  const displayedWidth = naturalSize ? naturalSize.width * baseScale * zoom : VIEWPORT_SIZE;
  const displayedHeight = naturalSize ? naturalSize.height * baseScale * zoom : VIEWPORT_SIZE;

  const clampOffset = (x: number, y: number, targetZoom = zoom) => {
    if (!naturalSize) return { x: 0, y: 0 };
    const w = naturalSize.width * baseScale * targetZoom;
    const h = naturalSize.height * baseScale * targetZoom;
    const maxX = Math.max(0, (w - VIEWPORT_SIZE) / 2);
    const maxY = Math.max(0, (h - VIEWPORT_SIZE) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, x)),
      y: Math.min(maxY, Math.max(-maxY, y)),
    };
  };

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    setNaturalSize({ width: img.naturalWidth, height: img.naturalHeight });
    setOffset({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      offsetX: offset.x,
      offsetY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset(
      clampOffset(dragStartRef.current.offsetX + dx, dragStartRef.current.offsetY + dy)
    );
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleZoomChange = (nextZoom: number) => {
    setZoom(nextZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom));
  };

  const handleApply = () => {
    const img = imgRef.current;
    if (!img || !naturalSize) return;

    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const totalScale = baseScale * zoom;
    const cropSizeInSource = VIEWPORT_SIZE / totalScale;
    const sourceCenterX = naturalSize.width / 2 - offset.x / totalScale;
    const sourceCenterY = naturalSize.height / 2 - offset.y / totalScale;
    const sx = sourceCenterX - cropSizeInSource / 2;
    const sy = sourceCenterY - cropSizeInSource / 2;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      img,
      sx,
      sy,
      cropSizeInSource,
      cropSizeInSource,
      0,
      0,
      OUTPUT_SIZE,
      OUTPUT_SIZE
    );

    const outputType =
      file.type === "image/png" || file.type === "image/webp"
        ? file.type
        : "image/jpeg";

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const croppedFile = new File([blob], file.name, {
          type: outputType,
          lastModified: Date.now(),
        });
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(croppedFile);
        onComplete(dataTransfer.files);
      },
      outputType,
      0.92
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="bg-background border border-border rounded-lg shadow-xl p-6 flex flex-col items-center gap-4 w-full max-w-sm">
        <div className="text-center">
          <h2 className="text-lg font-semibold">Crop Profile Picture</h2>
          <p className="text-xs text-muted-foreground">
            Drag to reposition and use the slider to zoom
          </p>
        </div>

        <div
          className="relative overflow-hidden rounded-md bg-black select-none touch-none cursor-grab active:cursor-grabbing"
          style={{ width: VIEWPORT_SIZE, height: VIEWPORT_SIZE }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imgRef}
            src={imageUrl}
            alt="Crop source"
            onLoad={handleImageLoad}
            draggable={false}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: displayedWidth,
              height: displayedHeight,
              maxWidth: "none",
              transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
              pointerEvents: "none",
            }}
          />

          {/* Circular crop guide overlay */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-white/90"
            style={{
              boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.55)",
            }}
          />
        </div>

        <div className="flex items-center gap-3 w-full px-2">
          <ZoomOut className="h-4 w-4 text-muted-foreground shrink-0" />
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
            aria-label="Zoom"
            className="w-full accent-primary cursor-pointer"
          />
          <ZoomIn className="h-4 w-4 text-muted-foreground shrink-0" />
        </div>

        <div className="flex justify-end gap-2 w-full">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" variant="submit" onClick={handleApply}>
            Apply Crop
          </Button>
        </div>
      </div>
    </div>
  );
}
