import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type KpiGridProps = {
  items: Array<{ label: string; value: number; caption: string }>;
};

export function KpiGrid({ items }: KpiGridProps) {
  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label} className="border-border/80 shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{item.label}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tracking-tight text-foreground">{item.value}</p>
            <p className="pt-1 text-xs text-muted-foreground">{item.caption}</p>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}
