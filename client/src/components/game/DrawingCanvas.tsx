import { useRef, useState, useEffect, useCallback } from "react";
import { Eraser, Pencil, Trash2, Square, Circle, Minus, Star, Shield, Crown } from "lucide-react";
import { cn } from "@/lib/utils";

type Tool = "pen" | "eraser" | "rectangle" | "circle" | "line";
type StampShape = "star" | "shield" | "crown";

interface DrawingCanvasProps {
  onInteract?: () => void;
}

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, fillColor: string) {
  const spikes = 5;
  const outerRadius = size;
  const innerRadius = size * 0.4;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (Math.PI / spikes) * i - Math.PI / 2;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();
}

function drawShield(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, fillColor: string) {
  const w = size * 0.8;
  const h = size * 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - w, cy - h * 0.5);
  ctx.lineTo(cx + w, cy - h * 0.5);
  ctx.lineTo(cx + w, cy + h * 0.1);
  ctx.quadraticCurveTo(cx + w * 0.8, cy + h * 0.6, cx, cy + h * 0.5);
  ctx.quadraticCurveTo(cx - w * 0.8, cy + h * 0.6, cx - w, cy + h * 0.1);
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();
}

function drawCrown(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, fillColor: string) {
  const w = size;
  const h = size * 0.8;
  ctx.beginPath();
  ctx.moveTo(cx - w, cy + h * 0.5);
  ctx.lineTo(cx - w, cy - h * 0.1);
  ctx.lineTo(cx - w * 0.5, cy + h * 0.15);
  ctx.lineTo(cx, cy - h * 0.5);
  ctx.lineTo(cx + w * 0.5, cy + h * 0.15);
  ctx.lineTo(cx + w, cy - h * 0.1);
  ctx.lineTo(cx + w, cy + h * 0.5);
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();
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
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState("#000000");
  const [lineWidth, setLineWidth] = useState(5);
  const [tool, setTool] = useState<Tool>("pen");
  const [stampSize, setStampSize] = useState(40);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const colorPickerRef = useRef<HTMLDivElement>(null);
  const startPoint = useRef<{ x: number; y: number } | null>(null);
  const snapshotRef = useRef<ImageData | null>(null);

  const widths = [2, 5, 10, 20];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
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

  const placeStamp = useCallback((shape: StampShape, x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    onInteract?.();

    if (shape === "star") drawStar(ctx, x, y, stampSize, color);
    else if (shape === "shield") drawShield(ctx, x, y, stampSize, color);
    else if (shape === "crown") drawCrown(ctx, x, y, stampSize, color);
  }, [color, stampSize, onInteract]);

  const [activeStamp, setActiveStamp] = useState<StampShape | null>(null);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    onInteract?.();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { offsetX, offsetY } = getCoordinates(e, canvas);

    if (activeStamp) {
      placeStamp(activeStamp, offsetX, offsetY);
      return;
    }

    setIsDrawing(true);

    if (tool === "rectangle" || tool === "circle" || tool === "line") {
      startPoint.current = { x: offsetX, y: offsetY };
      snapshotRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
    } else {
      ctx.beginPath();
      ctx.moveTo(offsetX, offsetY);
      ctx.strokeStyle = tool === "eraser" ? "#ffffff" : color;
      ctx.lineWidth = tool === "eraser" ? lineWidth * 3 : lineWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || activeStamp) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { offsetX, offsetY } = getCoordinates(e, canvas);

    if (tool === "rectangle" || tool === "circle" || tool === "line") {
      if (!startPoint.current || !snapshotRef.current) return;
      ctx.putImageData(snapshotRef.current, 0, 0);

      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const sx = startPoint.current.x;
      const sy = startPoint.current.y;

      if (tool === "rectangle") {
        ctx.fillRect(sx, sy, offsetX - sx, offsetY - sy);
      } else if (tool === "circle") {
        const rx = Math.abs(offsetX - sx) / 2;
        const ry = Math.abs(offsetY - sy) / 2;
        const cx = sx + (offsetX - sx) / 2;
        const cy = sy + (offsetY - sy) / 2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (tool === "line") {
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(offsetX, offsetY);
        ctx.stroke();
      }
    } else {
      ctx.lineTo(offsetX, offsetY);
      ctx.stroke();
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    startPoint.current = null;
    snapshotRef.current = null;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const selectTool = (t: Tool) => {
    setTool(t);
    setActiveStamp(null);
  };

  const selectStamp = (shape: StampShape) => {
    setActiveStamp(prev => prev === shape ? null : shape);
  };

  const pickColor = (c: string) => {
    setColor(c);
    if (tool === "eraser") selectTool("pen");
    setShowColorPicker(false);
  };

  const cursorStyle = activeStamp
    ? "cursor-crosshair"
    : tool === "eraser"
    ? "cursor-cell"
    : (tool === "rectangle" || tool === "circle" || tool === "line")
      ? "cursor-crosshair"
      : "";

  const penCursorSvg = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Cpath d='M3 21l1.5-4.5L17.7 3.3a1 1 0 011.4 0l1.6 1.6a1 1 0 010 1.4L7.5 19.5z' fill='%23333' stroke='%23fff' stroke-width='0.5'/%3E%3C/svg%3E") 2 22, auto`;

  return (
    <div className="flex flex-col gap-4 w-full max-w-2xl mx-auto">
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
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Shapes:</span>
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
            width={800}
            height={533}
            className={cn("w-full h-full", cursorStyle)}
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
            {activeStamp ? `Click to place ${activeStamp}` : "Draw here"}
          </div>
        </div>
      </div>
    </div>
  );
}
