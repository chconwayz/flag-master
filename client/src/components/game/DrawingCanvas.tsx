import { useRef, useState, useEffect } from "react";
import { Eraser, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface DrawingCanvasProps {
  onInteract?: () => void;
}

export function DrawingCanvas({ onInteract }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState("#000000");
  const [lineWidth, setLineWidth] = useState(5);
  const [tool, setTool] = useState<"pen" | "eraser">("pen");

  // Colors for flags
  const colors = [
    "#000000", // Black
    "#FFFFFF", // White
    "#FF0000", // Red
    "#0000FF", // Blue
    "#008000", // Green
    "#FFFF00", // Yellow
    "#FFA500", // Orange
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set initial canvas background to white
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    onInteract?.();
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    setIsDrawing(true);
    const { offsetX, offsetY } = getCoordinates(e, canvas);
    
    ctx.beginPath();
    ctx.moveTo(offsetX, offsetY);
    ctx.strokeStyle = tool === "eraser" ? "#ffffff" : color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { offsetX, offsetY } = getCoordinates(e, canvas);
    ctx.lineTo(offsetX, offsetY);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }
    
    const rect = canvas.getBoundingClientRect();
    return {
      offsetX: clientX - rect.left,
      offsetY: clientY - rect.top
    };
  };

  return (
    <div className="flex flex-col gap-4 w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg border border-border p-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            {colors.map((c) => (
              <button
                key={c}
                onClick={() => { setColor(c); setTool("pen"); }}
                className={cn(
                  "w-8 h-8 rounded-full border border-gray-200 shadow-sm transition-transform hover:scale-110",
                  color === c && tool === "pen" && "ring-2 ring-primary ring-offset-2 scale-110"
                )}
                style={{ backgroundColor: c }}
                aria-label={`Select color ${c}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2 bg-muted/50 p-1 rounded-lg">
            <button
              onClick={() => setTool("pen")}
              className={cn(
                "p-2 rounded-md transition-colors",
                tool === "pen" ? "bg-white shadow text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Pencil className="w-5 h-5" />
            </button>
            <button
              onClick={() => setTool("eraser")}
              className={cn(
                "p-2 rounded-md transition-colors",
                tool === "eraser" ? "bg-white shadow text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Eraser className="w-5 h-5" />
            </button>
            <div className="w-px h-6 bg-border mx-1" />
            <button
              onClick={clearCanvas}
              className="p-2 rounded-md text-destructive hover:bg-destructive/10 transition-colors"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Canvas Area */}
        <div className="relative w-full aspect-[3/2] border-2 border-dashed border-gray-200 rounded-lg overflow-hidden bg-white touch-none">
          <canvas
            ref={canvasRef}
            width={800}
            height={533}
            className="w-full h-full cursor-crosshair"
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
          />
          <div className="absolute top-2 right-2 text-xs text-muted-foreground bg-white/80 px-2 py-1 rounded pointer-events-none">
            Draw here
          </div>
        </div>
      </div>
    </div>
  );
}
