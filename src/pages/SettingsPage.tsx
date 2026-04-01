import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { env } from "@/config/env";

export function SettingsPage() {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
        <CardHeader>
          <CardTitle>Conexión API</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Base URL actual:</p>
          <p className="pt-1 text-sm font-medium text-foreground">{env.apiBaseUrl}</p>
        </CardContent>
      </Card>

      <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
        <CardHeader>
          <CardTitle>Notas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>- Configura VITE_API_BASE_URL en tus env de frontend.</p>
          <p>- El panel consume endpoints de inquiries, conversaciones y health.</p>
          <p>- Esta sección queda lista para credenciales y roles más adelante.</p>
        </CardContent>
      </Card>
    </div>
  );
}
