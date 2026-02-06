import { useRef, useState, useEffect, useCallback } from "react";
import { Eraser, Pencil, Trash2, Square, Circle, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

type Tool = "pen" | "eraser" | "rectangle" | "circle" | "line";

interface DrawingCanvasProps {
  onInteract?: () => void;
}

export function DrawingCanvas({ onInteract }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState("#000000");
  const [lineWidth, setLineWidth] = useState(5);
  const [tool, setTool] = useState<Tool>("pen");
  const startPoint = useRef<{ x: number; y: number } | null>(null);
  const snapshotRef = useRef<ImageData | null>(null);

  const colors = [
    "#000000",
    "#FFFFFF",
    "#FF0000",
    "#0000FF",
    "#008000",
    "#FFFF00",
    "#FFA500",
  ];

  const widths = [2, 5, 10, 20];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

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

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    onInteract?.();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    setIsDrawing(true);
    const { offsetX, offsetY } = getCoordinates(e, canvas);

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
    if (!isDrawing) return;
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

  const cursorStyle = tool === "eraser"
    ? "cursor-cell"
    : (tool === "rectangle" || tool === "circle" || tool === "line")
      ? "cursor-crosshair"
      : "";

  const penCursorSvg = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Cpath d='M3 21l1.5-4.5L17.7 3.3a1 1 0 011.4 0l1.6 1.6a1 1 0 010 1.4L7.5 19.5z' fill='%23333' stroke='%23fff' stroke-width='0.5'/%3E%3C/svg%3E") 2 22, auto`;

  return (
    <div className="flex flex-col gap-4 w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg border border-border p-4">
        <div className="flex flex-col gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            {colors.map((c) => (
              <button
                key={c}
                data-testid={`color-${c.replace('#', '')}`}
                onClick={() => { setColor(c); if (tool === "eraser") setTool("pen"); }}
                className={cn(
                  "w-8 h-8 rounded-full border border-gray-200 shadow-sm transition-transform hover:scale-110",
                  color === c && tool !== "eraser" && "ring-2 ring-primary ring-offset-2 scale-110"
                )}
                style={{ backgroundColor: c }}
                aria-label={`Select color ${c}`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 bg-muted/50 p-1 rounded-lg">
              <button
                data-testid="tool-pen"
                onClick={() => setTool("pen")}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  tool === "pen" ? "bg-white shadow text-primary" : "text-muted-foreground hover:text-foreground"
                )}
                title="Pen"
              >
                <Pencil className="w-5 h-5" />
              </button>
              <button
                data-testid="tool-line"
                onClick={() => setTool("line")}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  tool === "line" ? "bg-white shadow text-primary" : "text-muted-foreground hover:text-foreground"
                )}
                title="Line"
              >
                <Minus className="w-5 h-5" />
              </button>
              <button
                data-testid="tool-rectangle"
                onClick={() => setTool("rectangle")}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  tool === "rectangle" ? "bg-white shadow text-primary" : "text-muted-foreground hover:text-foreground"
                )}
                title="Filled Rectangle"
              >
                <Square className="w-5 h-5" />
              </button>
              <button
                data-testid="tool-circle"
                onClick={() => setTool("circle")}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  tool === "circle" ? "bg-white shadow text-primary" : "text-muted-foreground hover:text-foreground"
                )}
                title="Filled Circle"
              >
                <Circle className="w-5 h-5" />
              </button>
              <div className="w-px h-6 bg-border mx-0.5" />
              <button
                data-testid="tool-eraser"
                onClick={() => setTool("eraser")}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  tool === "eraser" ? "bg-white shadow text-primary" : "text-muted-foreground hover:text-foreground"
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
        </div>

        <div className="relative w-full aspect-[3/2] border-2 border-dashed border-gray-200 rounded-lg overflow-hidden bg-white touch-none">
          <canvas
            ref={canvasRef}
            width={800}
            height={533}
            className={cn("w-full h-full", cursorStyle)}
            style={tool === "pen" ? { cursor: penCursorSvg } : undefined}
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
            Draw here
          </div>
        </div>
      </div>
    </div>
  );
}
