import { cn } from "@/lib/utils";

type ChatBubbleProps = {
  direction: "IN" | "OUT";
  text: string;
  time: string;
};

export function ChatBubble({ direction, text, time }: ChatBubbleProps) {
  const isIncoming = direction === "IN";

  return (
    <div className={cn("flex w-full", isIncoming ? "justify-start" : "justify-end") }>
      <div
        className={cn(
          "max-w-[82%] rounded-2xl px-3 py-2 shadow-sm",
          isIncoming ? "rounded-tl-md bg-card text-card-foreground" : "rounded-tr-md bg-[var(--sidebar-accent)] text-accent-foreground"
        )}
      >
        <p className="whitespace-pre-wrap text-sm leading-relaxed">{text}</p>
        <p className="pt-1 text-right text-[11px] text-muted-foreground">{time}</p>
      </div>
    </div>
  );
}
