import { Check, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/inquiries/StatusBadge";
import { useInquiries } from "@/hooks/useInquiries";
import type { InquiryStatus } from "@/types/api";

const statusOptions: InquiryStatus[] = [
  "NEW",
  "QUALIFIED",
  "PENDING_FOLLOWUP",
  "APPOINTMENT_TENTATIVE",
  "APPOINTMENT_CONFIRMED",
  "CLOSED"
];

export function InquiriesPage() {
  const {
    filteredInquiries,
    selectedInquiryId,
    setSelectedInquiryId,
    inquiryDetailQuery,
    notesDraft,
    setNotesDraft,
    statusDraft,
    setStatusDraft,
    saveStatus,
    saveNotes,
    updateStatusMutation,
    updateNotesMutation
  } = useInquiries();

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.3fr_1fr]">
      <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
        <CardHeader>
          <CardTitle className="text-base">Listado de Leads</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Folio</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Necesidad</TableHead>
                <TableHead>Plan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInquiries.map((item) => (
                <TableRow
                  key={item.id}
                  className={item.id === selectedInquiryId ? "bg-muted/60" : "cursor-pointer"}
                  onClick={() => setSelectedInquiryId(item.id)}
                >
                  <TableCell className="font-medium">{item.folio}</TableCell>
                  <TableCell>
                    <StatusBadge status={item.status} />
                  </TableCell>
                  <TableCell className="max-w-[280px] truncate">{item.mainNeed || "-"}</TableCell>
                  <TableCell>{item.recommendedPlan || "-"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
        <CardHeader>
          <CardTitle className="text-base">Detalle y Acciones</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {inquiryDetailQuery.data?.data ? (
            <>
              <div className="space-y-1 rounded-lg border p-3">
                <p className="text-sm text-muted-foreground">Folio</p>
                <p className="font-medium text-foreground">{inquiryDetailQuery.data.data.folio}</p>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">Estado</p>
                <Select value={statusDraft} onValueChange={(value) => setStatusDraft(value as InquiryStatus)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona estado" />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button className="w-full gap-2" onClick={saveStatus} disabled={updateStatusMutation.isPending}>
                  <Check className="size-4" />
                  Guardar estado
                </Button>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">Notas internas</p>
                <Textarea
                  value={notesDraft}
                  onChange={(event) => setNotesDraft(event.target.value)}
                  className="min-h-32"
                  placeholder="Seguimiento, acuerdos, observaciones..."
                />
                <Button variant="secondary" className="w-full gap-2" onClick={saveNotes} disabled={updateNotesMutation.isPending}>
                  <Save className="size-4" />
                  Guardar notas
                </Button>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Selecciona un lead para ver su detalle.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
