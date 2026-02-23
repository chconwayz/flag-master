import { useRef, useState, useEffect, useCallback } from "react";
import { Eraser, Pencil, Trash2, Square, Circle, Minus, Star, Shield, Crown, MousePointer2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Tool = "select" | "pen" | "eraser" | "rectangle" | "circle" | "line";
type ShapeType = "star" | "shield" | "crown" | "rectangle" | "circle";

interface ShapeObject {
  id: number;
  type: ShapeType;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
}

type HandlePosition = "nw" | "ne" | "sw" | "se";

interface DrawingCanvasProps {
  onInteract?: () => void;
}

const HANDLE_SIZE = 10;

function drawStarPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, outerW: number, outerH: number) {
  const spikes = 5;
  const outerRadiusX = outerW / 2;
  const outerRadiusY = outerH / 2;
  const innerRadiusX = outerRadiusX * 0.4;
  const innerRadiusY = outerRadiusY * 0.4;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const rx = i % 2 === 0 ? outerRadiusX : innerRadiusX;
    const ry = i % 2 === 0 ? outerRadiusY : innerRadiusY;
    const angle = (Math.PI / spikes) * i - Math.PI / 2;
    const x = cx + Math.cos(angle) * rx;
    const y = cy + Math.sin(angle) * ry;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawShieldPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number) {
  const hw = w / 2;
  const hh = h / 2;
  ctx.beginPath();
  ctx.moveTo(cx - hw, cy - hh);
  ctx.lineTo(cx + hw, cy - hh);
  ctx.lineTo(cx + hw, cy + hh * 0.1);
  ctx.quadraticCurveTo(cx + hw * 0.8, cy + hh * 0.7, cx, cy + hh);
  ctx.quadraticCurveTo(cx - hw * 0.8, cy + hh * 0.7, cx - hw, cy + hh * 0.1);
  ctx.closePath();
}

function drawCrownPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number) {
  const hw = w / 2;
  const hh = h / 2;
  ctx.beginPath();
  ctx.moveTo(cx - hw, cy + hh);
  ctx.lineTo(cx - hw, cy - hh * 0.2);
  ctx.lineTo(cx - hw * 0.5, cy + hh * 0.2);
  ctx.lineTo(cx, cy - hh);
  ctx.lineTo(cx + hw * 0.5, cy + hh * 0.2);
  ctx.lineTo(cx + hw, cy - hh * 0.2);
  ctx.lineTo(cx + hw, cy + hh);
  ctx.closePath();
}

function renderShape(ctx: CanvasRenderingContext2D, shape: ShapeObject) {
  const cx = shape.x + shape.width / 2;
  const cy = shape.y + shape.height / 2;
  ctx.fillStyle = shape.color;

  switch (shape.type) {
    case "rectangle":
      ctx.fillRect(shape.x, shape.y, shape.width, shape.height);
      break;
    case "circle":
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.abs(shape.width) / 2, Math.abs(shape.height) / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "star":
      drawStarPath(ctx, cx, cy, Math.abs(shape.width), Math.abs(shape.height));
      ctx.fill();
      break;
    case "shield":
      drawShieldPath(ctx, cx, cy, Math.abs(shape.width), Math.abs(shape.height));
      ctx.fill();
      break;
    case "crown":
      drawCrownPath(ctx, cx, cy, Math.abs(shape.width), Math.abs(shape.height));
      ctx.fill();
      break;
  }
}

function hitTestShape(shape: ShapeObject, px: number, py: number): boolean {
  const minX = Math.min(shape.x, shape.x + shape.width);
  const maxX = Math.max(shape.x, shape.x + shape.width);
  const minY = Math.min(shape.y, shape.y + shape.height);
  const maxY = Math.max(shape.y, shape.y + shape.height);
  return px >= minX && px <= maxX && py >= minY && py <= maxY;
}

function getHandles(shape: ShapeObject): { pos: HandlePosition; x: number; y: number }[] {
  const minX = Math.min(shape.x, shape.x + shape.width);
  const maxX = Math.max(shape.x, shape.x + shape.width);
  const minY = Math.min(shape.y, shape.y + shape.height);
  const maxY = Math.max(shape.y, shape.y + shape.height);
  return [
    { pos: "nw", x: minX, y: minY },
    { pos: "ne", x: maxX, y: minY },
    { pos: "sw", x: minX, y: maxY },
    { pos: "se", x: maxX, y: maxY },
  ];
}

function hitTestHandle(shape: ShapeObject, px: number, py: number): HandlePosition | null {
  const handles = getHandles(shape);
  for (const h of handles) {
    if (Math.abs(px - h.x) <= HANDLE_SIZE && Math.abs(py - h.y) <= HANDLE_SIZE) {
      return h.pos;
    }
  }
  return null;
}

function drawSelectionUI(ctx: CanvasRenderingContext2D, shape: ShapeObject) {
  const minX = Math.min(shape.x, shape.x + shape.width);
  const maxX = Math.max(shape.x, shape.x + shape.width);
  const minY = Math.min(shape.y, shape.y + shape.height);
  const maxY = Math.max(shape.y, shape.y + shape.height);

  ctx.strokeStyle = "#3b82f6";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 3]);
  ctx.strokeRect(minX - 2, minY - 2, (maxX - minX) + 4, (maxY - minY) + 4);
  ctx.setLineDash([]);

  const handles = getHandles(shape);
  for (const h of handles) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(h.x - HANDLE_SIZE / 2, h.y - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE);
    ctx.strokeStyle = "#3b82f6";
    ctx.lineWidth = 2;
    ctx.strokeRect(h.x - HANDLE_SIZE / 2, h.y - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE);
  }
}

const commonColors = [
  { color: "#000000", label: "Black" },
  { color: "#FFFFFF", label: "White" },
  { color: "#FF0000", label: "Red" },
  { color: "#0000FF", label: "Blue" },
  { color: "#008000", label: "Green" },
  { color: "#FFFF00", label: "Yellow" },
  { color: "#FFA500", label: "Orange" },
  { color: "#800080", label: "Purple" },
  { color: "#00CED1", label: "Teal" },
  { color: "#8B4513", label: "Brown" },
  { color: "#FFC0CB", label: "Pink" },
  { color: "#808080", label: "Gray" },
];

export function DrawingCanvas({ onInteract }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState("#000000");
  const [lineWidth, setLineWidth] = useState(5);
  const [tool, setTool] = useState<Tool>("pen");
  const [stampSize, setStampSize] = useState(40);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const colorPickerRef = useRef<HTMLDivElement>(null);
  const startPoint = useRef<{ x: number; y: number } | null>(null);

  const [shapes, setShapes] = useState<ShapeObject[]>([]);
  const [selectedShapeId, setSelectedShapeId] = useState<number | null>(null);
  const [activeStamp, setActiveStamp] = useState<ShapeType | null>(null);
  const nextIdRef = useRef(1);

  const dragInfo = useRef<{
    mode: "move" | "resize";
    handle?: HandlePosition;
    startX: number;
    startY: number;
    origShape: ShapeObject;
  } | null>(null);

  const shapePreview = useRef<{ sx: number; sy: number; ex: number; ey: number } | null>(null);

  const widths = [2, 5, 10, 20];
  const CANVAS_W = 800;
  const CANVAS_H = 533;

  useEffect(() => {
    const bgCanvas = bgCanvasRef.current;
    if (!bgCanvas) return;
    bgCanvas.width = CANVAS_W;
    bgCanvas.height = CANVAS_H;
    const ctx = bgCanvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (colorPickerRef.current && !colorPickerRef.current.contains(e.target as Node)) {
        setShowColorPicker(false);
      }
    }
    if (showColorPicker) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showColorPicker]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (selectedShapeId !== null && (e.key === "Delete" || e.key === "Backspace")) {
        e.preventDefault();
        setShapes(prev => prev.filter(s => s.id !== selectedShapeId));
        setSelectedShapeId(null);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [selectedShapeId]);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const bgCanvas = bgCanvasRef.current;
    if (!canvas || !bgCanvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.drawImage(bgCanvas, 0, 0);

    for (const shape of shapes) {
      renderShape(ctx, shape);
    }

    if (shapePreview.current) {
      const p = shapePreview.current;
      ctx.fillStyle = color;
      if (tool === "rectangle") {
        ctx.fillRect(p.sx, p.sy, p.ex - p.sx, p.ey - p.sy);
      } else if (tool === "circle") {
        const rx = Math.abs(p.ex - p.sx) / 2;
        const ry = Math.abs(p.ey - p.sy) / 2;
        const cx = p.sx + (p.ex - p.sx) / 2;
        const cy = p.sy + (p.ey - p.sy) / 2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (tool === "line") {
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.sx, p.sy);
        ctx.lineTo(p.ex, p.ey);
        ctx.stroke();
      }
    }

    const selShape = shapes.find(s => s.id === selectedShapeId);
    if (selShape) {
      drawSelectionUI(ctx, selShape);
    }
  }, [shapes, selectedShapeId, color, tool, lineWidth]);

  useEffect(() => {
    redraw();
  }, [redraw]);

  const getCoordinates = useCallback((e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }
    return {
      offsetX: (clientX - rect.left) * scaleX,
      offsetY: (clientY - rect.top) * scaleY
    };
  }, []);

  const addShape = useCallback((type: ShapeType, x: number, y: number, w: number, h: number, fillColor: string): ShapeObject => {
    const shape: ShapeObject = {
      id: nextIdRef.current++,
      type,
      x,
      y,
      width: w,
      height: h,
      color: fillColor,
    };
    setShapes(prev => [...prev, shape]);
    return shape;
  }, []);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    onInteract?.();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { offsetX, offsetY } = getCoordinates(e, canvas);

    if (tool === "select") {
      const selShape = shapes.find(s => s.id === selectedShapeId);
      if (selShape) {
        const handle = hitTestHandle(selShape, offsetX, offsetY);
        if (handle) {
          dragInfo.current = {
            mode: "resize",
            handle,
            startX: offsetX,
            startY: offsetY,
            origShape: { ...selShape },
          };
          setIsDrawing(true);
          return;
        }
      }

      for (let i = shapes.length - 1; i >= 0; i--) {
        if (hitTestShape(shapes[i], offsetX, offsetY)) {
          setSelectedShapeId(shapes[i].id);
          dragInfo.current = {
            mode: "move",
            startX: offsetX,
            startY: offsetY,
            origShape: { ...shapes[i] },
          };
          setIsDrawing(true);
          return;
        }
      }

      setSelectedShapeId(null);
      return;
    }

    if (activeStamp) {
      const sz = stampSize * 2;
      addShape(activeStamp, offsetX - sz / 2, offsetY - sz / 2, sz, sz, color);
      return;
    }

    setIsDrawing(true);

    if (tool === "rectangle" || tool === "circle") {
      startPoint.current = { x: offsetX, y: offsetY };
      shapePreview.current = { sx: offsetX, sy: offsetY, ex: offsetX, ey: offsetY };
    } else if (tool === "line") {
      startPoint.current = { x: offsetX, y: offsetY };
      shapePreview.current = { sx: offsetX, sy: offsetY, ex: offsetX, ey: offsetY };
    } else {
      const bgCanvas = bgCanvasRef.current;
      if (!bgCanvas) return;
      const bgCtx = bgCanvas.getContext("2d");
      if (!bgCtx) return;
      bgCtx.beginPath();
      bgCtx.moveTo(offsetX, offsetY);
      bgCtx.strokeStyle = tool === "eraser" ? "#ffffff" : color;
      bgCtx.lineWidth = tool === "eraser" ? lineWidth * 3 : lineWidth;
      bgCtx.lineCap = "round";
      bgCtx.lineJoin = "round";
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { offsetX, offsetY } = getCoordinates(e, canvas);

    if (tool === "select" && dragInfo.current) {
      const dx = offsetX - dragInfo.current.startX;
      const dy = offsetY - dragInfo.current.startY;
      const orig = dragInfo.current.origShape;

      if (dragInfo.current.mode === "move") {
        setShapes(prev => prev.map(s =>
          s.id === orig.id
            ? { ...s, x: orig.x + dx, y: orig.y + dy }
            : s
        ));
      } else if (dragInfo.current.mode === "resize" && dragInfo.current.handle) {
        const h = dragInfo.current.handle;
        setShapes(prev => prev.map(s => {
          if (s.id !== orig.id) return s;

          const origMinX = Math.min(orig.x, orig.x + orig.width);
          const origMaxX = Math.max(orig.x, orig.x + orig.width);
          const origMinY = Math.min(orig.y, orig.y + orig.height);
          const origMaxY = Math.max(orig.y, orig.y + orig.height);

          let newMinX = origMinX;
          let newMaxX = origMaxX;
          let newMinY = origMinY;
          let newMaxY = origMaxY;

          if (h === "nw") {
            newMinX = origMinX + dx;
            newMinY = origMinY + dy;
          } else if (h === "ne") {
            newMaxX = origMaxX + dx;
            newMinY = origMinY + dy;
          } else if (h === "sw") {
            newMinX = origMinX + dx;
            newMaxY = origMaxY + dy;
          } else if (h === "se") {
            newMaxX = origMaxX + dx;
            newMaxY = origMaxY + dy;
          }

          return {
            ...s,
            x: newMinX,
            y: newMinY,
            width: newMaxX - newMinX,
            height: newMaxY - newMinY,
          };
        }));
      }
      return;
    }

    if (activeStamp) return;

    if (tool === "rectangle" || tool === "circle" || tool === "line") {
      if (!startPoint.current) return;
      shapePreview.current = {
        sx: startPoint.current.x,
        sy: startPoint.current.y,
        ex: offsetX,
        ey: offsetY,
      };
      redraw();
    } else {
      const bgCanvas = bgCanvasRef.current;
      if (!bgCanvas) return;
      const bgCtx = bgCanvas.getContext("2d");
      if (!bgCtx) return;
      bgCtx.lineTo(offsetX, offsetY);
      bgCtx.stroke();
      redraw();
    }
  };

  const stopDrawing = () => {
    if (tool === "select" && dragInfo.current) {
      dragInfo.current = null;
      setIsDrawing(false);
      return;
    }

    if (tool === "rectangle" || tool === "circle") {
      if (startPoint.current && shapePreview.current) {
        const p = shapePreview.current;
        const w = p.ex - p.sx;
        const h = p.ey - p.sy;
        if (Math.abs(w) > 2 && Math.abs(h) > 2) {
          addShape(
            tool === "rectangle" ? "rectangle" : "circle",
            Math.min(p.sx, p.ex),
            Math.min(p.sy, p.ey),
            Math.abs(w),
            Math.abs(h),
            color
          );
        }
      }
      shapePreview.current = null;
    } else if (tool === "line") {
      if (startPoint.current && shapePreview.current) {
        const p = shapePreview.current;
        const bgCanvas = bgCanvasRef.current;
        if (bgCanvas) {
          const bgCtx = bgCanvas.getContext("2d");
          if (bgCtx) {
            bgCtx.strokeStyle = color;
            bgCtx.lineWidth = lineWidth;
            bgCtx.lineCap = "round";
            bgCtx.beginPath();
            bgCtx.moveTo(p.sx, p.sy);
            bgCtx.lineTo(p.ex, p.ey);
            bgCtx.stroke();
          }
        }
      }
      shapePreview.current = null;
    }

    setIsDrawing(false);
    startPoint.current = null;
    redraw();
  };

  const clearCanvas = () => {
    const bgCanvas = bgCanvasRef.current;
    if (!bgCanvas) return;
    const bgCtx = bgCanvas.getContext("2d");
    if (!bgCtx) return;
    bgCtx.fillStyle = "#ffffff";
    bgCtx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    setShapes([]);
    setSelectedShapeId(null);
    redraw();
  };

  const selectTool = (t: Tool) => {
    setTool(t);
    setActiveStamp(null);
    if (t !== "select") setSelectedShapeId(null);
  };

  const selectStamp = (shape: ShapeType) => {
    if (activeStamp === shape) {
      setActiveStamp(null);
    } else {
      setActiveStamp(shape);
      setTool("pen");
      setSelectedShapeId(null);
    }
  };

  const pickColor = (c: string) => {
    setColor(c);
    if (tool === "eraser") selectTool("pen");
    setShowColorPicker(false);
  };

  const getCursorClass = () => {
    if (tool === "select") return "cursor-default";
    if (activeStamp) return "cursor-crosshair";
    if (tool === "eraser") return "cursor-cell";
    if (tool === "rectangle" || tool === "circle" || tool === "line") return "cursor-crosshair";
    return "";
  };

  const penCursorSvg = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Cpath d='M3 21l1.5-4.5L17.7 3.3a1 1 0 011.4 0l1.6 1.6a1 1 0 010 1.4L7.5 19.5z' fill='%23333' stroke='%23fff' stroke-width='0.5'/%3E%3C/svg%3E") 2 22, auto`;

  const getHintText = () => {
    if (activeStamp) return `Click to place ${activeStamp}`;
    if (tool === "select") {
      if (selectedShapeId !== null) return "Drag to move, corners to resize, Delete key to remove";
      return "Click a shape to select it";
    }
    return "Draw here";
  };

  return (
    <div className="flex flex-col gap-4 w-full max-w-2xl mx-auto">
      <canvas ref={bgCanvasRef} className="hidden" />
      <div className="bg-white rounded-xl shadow-lg border border-border p-4">
        <div className="flex flex-col gap-3 mb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 bg-muted/50 p-1 rounded-lg">
              <div className="relative" ref={colorPickerRef}>
                <button
                  data-testid="button-rgb-picker"
                  onClick={() => setShowColorPicker(!showColorPicker)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-2 rounded-md transition-colors font-semibold text-sm",
                    showColorPicker ? "bg-white shadow text-primary" : "text-muted-foreground hover:text-foreground"
                  )}
                  title="Color picker"
                >
                  <div
                    className="w-4 h-4 rounded-full border border-gray-300 shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <span>RGB</span>
                </button>

                {showColorPicker && (
                  <div className="absolute top-full left-0 mt-2 bg-white rounded-xl shadow-2xl border border-border p-3 z-50 w-56">
                    <div className="grid grid-cols-6 gap-1.5 mb-3">
                      {commonColors.map((c) => (
                        <button
                          key={c.color}
                          data-testid={`color-${c.color.replace('#', '')}`}
                          onClick={() => pickColor(c.color)}
                          className={cn(
                            "w-7 h-7 rounded-full border shadow-sm transition-transform hover:scale-110",
                            color === c.color ? "ring-2 ring-primary ring-offset-1 scale-110" : "",
                            c.color === "#FFFFFF" ? "border-gray-300" : "border-gray-200"
                          )}
                          style={{ backgroundColor: c.color }}
                          title={c.label}
                        />
                      ))}
                    </div>
                    <div className="border-t border-border pt-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <span className="text-xs text-muted-foreground font-medium">Custom:</span>
                        <input
                          data-testid="color-picker-input"
                          type="color"
                          value={color}
                          onChange={(e) => { setColor(e.target.value); if (tool === "eraser") selectTool("pen"); }}
                          className="w-full h-8 rounded cursor-pointer border-0 p-0"
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>

              <div className="w-px h-6 bg-border mx-0.5" />
              <button
                data-testid="tool-select"
                onClick={() => selectTool("select")}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  tool === "select" && !activeStamp ? "bg-white shadow text-primary" : "text-muted-foreground hover:text-foreground"
                )}
                title="Select & Move"
              >
                <MousePointer2 className="w-5 h-5" />
              </button>
              <button
                data-testid="tool-pen"
                onClick={() => selectTool("pen")}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  tool === "pen" && !activeStamp ? "bg-white shadow text-primary" : "text-muted-foreground hover:text-foreground"
                )}
                title="Pen"
              >
                <Pencil className="w-5 h-5" />
              </button>
              <button
                data-testid="tool-line"
                onClick={() => selectTool("line")}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  tool === "line" && !activeStamp ? "bg-white shadow text-primary" : "text-muted-foreground hover:text-foreground"
                )}
                title="Line"
              >
                <Minus className="w-5 h-5" />
              </button>
              <button
                data-testid="tool-rectangle"
                onClick={() => selectTool("rectangle")}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  tool === "rectangle" && !activeStamp ? "bg-white shadow text-primary" : "text-muted-foreground hover:text-foreground"
                )}
                title="Filled Rectangle"
              >
                <Square className="w-5 h-5" />
              </button>
              <button
                data-testid="tool-circle"
                onClick={() => selectTool("circle")}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  tool === "circle" && !activeStamp ? "bg-white shadow text-primary" : "text-muted-foreground hover:text-foreground"
                )}
                title="Filled Circle"
              >
                <Circle className="w-5 h-5" />
              </button>
              <div className="w-px h-6 bg-border mx-0.5" />
              <button
                data-testid="tool-eraser"
                onClick={() => { selectTool("eraser"); }}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  tool === "eraser" && !activeStamp ? "bg-white shadow text-primary" : "text-muted-foreground hover:text-foreground"
                )}
                title="Eraser"
              >
                <Eraser className="w-5 h-5" />
              </button>
              <div className="w-px h-6 bg-border mx-0.5" />
              <button
                data-testid="button-clear-canvas"
                onClick={clearCanvas}
                className="p-2 rounded-md text-destructive hover:bg-destructive/10 transition-colors"
                title="Clear Canvas"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-1.5 bg-muted/50 p-1 rounded-lg">
              {widths.map((w) => (
                <button
                  key={w}
                  data-testid={`width-${w}`}
                  onClick={() => setLineWidth(w)}
                  className={cn(
                    "flex items-center justify-center w-9 h-9 rounded-md transition-colors",
                    lineWidth === w ? "bg-white shadow text-primary" : "text-muted-foreground hover:text-foreground"
                  )}
                  title={`Width ${w}px`}
                >
                  <div
                    className="rounded-full bg-current"
                    style={{ width: Math.min(w + 2, 20), height: Math.min(w + 2, 20) }}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Stamps:</span>
            <div className="flex items-center gap-1.5 bg-muted/50 p-1 rounded-lg">
              <button
                data-testid="stamp-star"
                onClick={() => selectStamp("star")}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  activeStamp === "star" ? "bg-white shadow text-primary" : "text-muted-foreground hover:text-foreground"
                )}
                title="Star stamp - click on canvas to place"
              >
                <Star className="w-5 h-5" />
              </button>
              <button
                data-testid="stamp-shield"
                onClick={() => selectStamp("shield")}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  activeStamp === "shield" ? "bg-white shadow text-primary" : "text-muted-foreground hover:text-foreground"
                )}
                title="Shield stamp - click on canvas to place"
              >
                <Shield className="w-5 h-5" />
              </button>
              <button
                data-testid="stamp-crown"
                onClick={() => selectStamp("crown")}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  activeStamp === "crown" ? "bg-white shadow text-primary" : "text-muted-foreground hover:text-foreground"
                )}
                title="Crown stamp - click on canvas to place"
              >
                <Crown className="w-5 h-5" />
              </button>
            </div>
            {activeStamp && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Size:</span>
                <input
                  data-testid="stamp-size-slider"
                  type="range"
                  min={15}
                  max={80}
                  value={stampSize}
                  onChange={(e) => setStampSize(Number(e.target.value))}
                  className="w-24 h-2 accent-primary"
                />
                <span className="text-xs text-muted-foreground w-8">{stampSize}px</span>
              </div>
            )}
          </div>
        </div>

        <div className="relative w-full aspect-[3/2] border-2 border-dashed border-gray-200 rounded-lg overflow-hidden bg-white touch-none">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className={cn("w-full h-full", getCursorClass())}
            style={tool === "pen" && !activeStamp ? { cursor: penCursorSvg } : undefined}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            data-testid="drawing-canvas"
          />
          <div className="absolute top-2 right-2 text-xs text-muted-foreground bg-white/80 px-2 py-1 rounded pointer-events-none">
            {getHintText()}
          </div>
        </div>
      </div>
    </div>
  );
}
