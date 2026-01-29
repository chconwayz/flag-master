import { cn } from "@/lib/utils";
import { getFlagUrl } from "@/lib/game-logic";

interface FlagCardProps {
  code: string;
  name: string;
  className?: string;
  showLabel?: boolean;
}

export function FlagCard({ code, name, className, showLabel = false }: FlagCardProps) {
  return (
    <div className={cn("relative group perspective-1000", className)}>
      <div className="relative overflow-hidden rounded-xl border border-border/50 bg-white shadow-lg shadow-black/5 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
        {/* Flag Image */}
        <div className="aspect-[3/2] w-full bg-muted/20 flex items-center justify-center relative">
          <img
            src={getFlagUrl(code)}
            alt={`Flag of ${name}`}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 ring-1 ring-inset ring-black/5 rounded-xl pointer-events-none" />
        </div>

        {/* Optional Label */}
        {showLabel && (
          <div className="p-3 bg-white border-t border-border/50 text-center">
            <p className="font-semibold text-foreground truncate">{name}</p>
          </div>
        )}
      </div>
    </div>
  );
}
