import { useEffect, useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useServices } from "@/hooks/useServices";
import type { ServiceItem } from "@/types/api";

function translateMode(mode?: string) {
  const map: Record<string, string> = {
    in_person: "Presencial",
    video_call: "Videollamada"
  };

  return mode ? map[mode] ?? mode.replaceAll("_", " ") : "Sin modo";
}

function formatPrice(priceFrom?: number, priceTo?: number) {
  if (typeof priceFrom === "number" && typeof priceTo === "number") {
    if (priceFrom === priceTo) {
      return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(priceFrom);
    }

    return `${new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(priceFrom)} - ${new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(priceTo)}`;
  }

  if (typeof priceFrom === "number") {
    return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(priceFrom);
  }

  return "Costo no disponible";
}

export function ServicesPage() {
  const { services, editingService, isModalOpen, openCreateModal, openEditModal, closeModal, saveService, isSaving } = useServices();

  return (
    <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle className="text-base">Servicios</CardTitle>
          <p className="text-sm text-muted-foreground">Administra el catálogo de servicios desde una tabla con edición por modal.</p>
        </div>
        <Button className="gap-2" onClick={openCreateModal}>
          <Plus className="size-4" />
          Nuevo servicio
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead>Duración</TableHead>
              <TableHead>Modo</TableHead>
              <TableHead>Costo</TableHead>
              <TableHead>Capacidad</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.map((service) => (
              <TableRow key={service.id}>
                <TableCell className="font-medium">{service.name}</TableCell>
                <TableCell className="max-w-[340px] truncate">{service.description || "Sin descripción"}</TableCell>
                <TableCell>{service.durationMinutes} min</TableCell>
                <TableCell>{translateMode(service.mode)}</TableCell>
                <TableCell>{formatPrice(service.priceFrom, service.priceTo)}</TableCell>
                <TableCell>{service.capacity}</TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" className="gap-2" onClick={() => openEditModal(service)}>
                    <Pencil className="size-4" />
                    Editar
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>

      <ServiceModal
        open={isModalOpen}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
        service={editingService}
        onSubmit={saveService}
        isSaving={isSaving}
      />
    </Card>
  );
}

type ServiceModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: ServiceItem | null;
  onSubmit: (payload: {
    name: string;
    description: string;
    durationMinutes: number;
    mode: string;
    slotIntervalMinutes: number;
    capacity: number;
    priceFrom?: number;
    priceTo?: number;
  }) => Promise<void>;
  isSaving: boolean;
};

function ServiceModal({ open, onOpenChange, service, onSubmit, isSaving }: ServiceModalProps) {
  const [mode, setMode] = useState("in_person");

  useEffect(() => {
    setMode(service?.mode ?? "in_person");
  }, [service, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{service ? "Editar servicio" : "Nuevo servicio"}</DialogTitle>
          <DialogDescription>
            {service ? "Actualiza la información del servicio seleccionado." : "Crea un nuevo servicio para el negocio."}
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            await onSubmit({
              name: String(formData.get("name") ?? ""),
              description: String(formData.get("description") ?? ""),
              durationMinutes: Number(formData.get("durationMinutes") ?? 0),
              mode,
              slotIntervalMinutes: Number(formData.get("slotIntervalMinutes") ?? 0),
              capacity: Number(formData.get("capacity") ?? 1),
              priceFrom: formData.get("priceFrom") ? Number(formData.get("priceFrom")) : undefined,
              priceTo: formData.get("priceTo") ? Number(formData.get("priceTo")) : undefined
            });
          }}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-foreground">Nombre</label>
              <Input name="name" defaultValue={service?.name ?? ""} placeholder="Ej. Limpieza dental" />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-foreground">Descripción</label>
              <Textarea name="description" defaultValue={service?.description ?? ""} placeholder="Describe el servicio" className="min-h-28" />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Duración (min)</label>
              <Input name="durationMinutes" type="number" defaultValue={service?.durationMinutes ?? 30} />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Modo</label>
              <Select value={mode} onValueChange={(value) => setMode(value ?? "in_person")}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecciona un modo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in_person">Presencial</SelectItem>
                  <SelectItem value="video_call">Videollamada</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Intervalo de slot (min)</label>
              <Input name="slotIntervalMinutes" type="number" defaultValue={service?.slotIntervalMinutes ?? 15} />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Capacidad</label>
              <Input name="capacity" type="number" defaultValue={service?.capacity ?? 1} />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Costo desde</label>
              <Input name="priceFrom" type="number" defaultValue={service?.priceFrom ?? ""} />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Costo hasta</label>
              <Input name="priceTo" type="number" defaultValue={service?.priceTo ?? ""} />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Guardando..." : service ? "Guardar cambios" : "Crear servicio"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
