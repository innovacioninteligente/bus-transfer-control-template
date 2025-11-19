import { CheckCircle2, Circle, Clock, Milestone, User, Bot } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import Header from "@/components/layout/header";

const roadmapData = [
    {
        phase: "FASE 0: Configuración y Prerrequisitos",
        objective: "Establecer la cuenta de Verifacti y asegurar el entorno de desarrollo.",
        requirements: [
            { id: "0.1", title: "Registro y API Key", tasks: [{ description: "Crear cuenta en Verifacti y obtener API Key/Secret.", owner: "manual" }], status: "pendiente" },
            { id: "0.2", title: "Declaración Responsable", tasks: [{ description: "Presentar el modelo de Declaración Responsable ante la AEAT.", owner: "manual" }], status: "pendiente" },
            { id: "0.3", title: "Creación de Capa de Servicio", tasks: [{ description: "Crear un servicio de backend seguro (Next.js API Route) para la API de Verifacti.", owner: "gemini" }], status: "completado" },
        ],
    },
    {
        phase: "FASE 1: Adaptación de Modelos y Lógica",
        objective: "Adaptar entidades y lógica de hashing para incluir metadatos de Verifacti.",
        requirements: [
            { id: "1.1", title: "Actualización de Modelos", tasks: [{ description: "Añadir campos verifactiId, qrCodeContent, aeatStatus a las entidades.", owner: "gemini" }], status: "completado" },
            { id: "1.2", title: "Ajuste del BillingRecord", tasks: [{ description: "Asegurar que el encadenamiento de hash SHA-256 interno continúa funcionando.", owner: "gemini" }], status: "completado" },
            { id: "1.3", title: "Normalización de Datos", tasks: [{ description: "Crear un mapper dedicado (invoiceToVerifactiJSON) para transformar datos de Firestore al payload de Verifacti.", owner: "gemini" }], status: "completado" },
            { id: "1.4", title: "Modelar Tipos de Factura", tasks: [{ description: "Adaptar schemas y mappers para facturas normales (F1), simplificadas (F2), a extranjeros (pasaporte) e intracomunitarias (VIES).", owner: "gemini" }], status: "completado" },
        ],
    },
    {
        phase: "FASE 2: Integración de Creación y Firma",
        objective: "Implementar la comunicación real con Verifacti para la creación de facturas.",
        requirements: [
            { id: "2.1", title: "Implementación de createInvoice", tasks: [{ description: "Modificar la API para generar el registro, enviarlo a Verifacti y guardar los metadatos.", owner: "gemini" }], status: "completado" },
            { id: "2.2", title: "Manejo de Errores de Firma", tasks: [{ description: "Implementar la gestión de errores de la API de Verifacti, actualizando el estado de la factura si el registro falla.", owner: "gemini" }], status: "completado" },
        ],
    },
    {
        phase: "FASE 3: Endpoints de Gestión de Facturas",
        objective: "Implementar el ciclo de vida completo de la factura según la API de Verifacti.",
        requirements: [
            { id: "3.1", title: "Implementación de Anulación (Anular factura)", tasks: [{ description: "Crear el servicio de backend para gestionar la anulación, comunicándose con Verifacti.", owner: "gemini" }], status: "pendiente" },
            { id: "3.2", title: "Implementación de Modificación (Modificar factura)", tasks: [{ description: "Crear el flujo para enviar una factura rectificativa a Verifacti.", owner: "gemini" }], status: "pendiente" },
            { id: "3.3", title: "Consulta de Estado (Estado registro / Estado factura)", tasks: [{ description: "Implementar una función que consulte el estado de las facturas en Verifacti y actualice Firestore.", ownerS: "gemini" }], status: "pendiente" },
            { id: "3.4", title: "Descarga de XML (Descargar XML)", tasks: [{ description: "Crear un endpoint que solicite y entregue el XML de un registro Verifacti.", owner: "gemini" }], status: "pendiente" },

        ],
    },
    {
        phase: "FASE 4: Cumplimiento Visual y UX",
        objective: "Generar los artefactos visuales requeridos y mejorar la experiencia de usuario.",
        requirements: [
            { id: "4.1", title: "Generación de QR en PDF", tasks: [{ description: "Modificar la generación de PDFs para embeber el QR code devuelto por Verifacti.", owner: "gemini" }], status: "pendiente" },
            { id: "4.2", title: "Inserción de Leyenda Legal", tasks: [{ description: "Asegurar que la plantilla PDF incluya la leyenda 'Factura verificable en la sede electrónica de la AEAT'.", owner: "gemini" }], status: "pendiente" },
            { id: "4.3", title: "Interfaz de Tipos de Factura", tasks: [{ description: "Añadir controles en la UI para seleccionar el tipo de factura y el tipo de identificación del cliente.", owner: "gemini" }], status: "pendiente" },
            { id: "4.4", title: "Módulo de Trazabilidad (UI)", tasks: [{ description: "Crear una vista de auditoría interna que muestre los BillingRecords asociados a una factura.", owner: "gemini" }], status: "pendiente" },
        ],
    },
    {
        phase: "FASE 5: Preparación para Producción (SaaS)",
        objective: "Asegurar la robustez y preparar la aplicación para el lanzamiento como servicio.",
        requirements: [
            { id: "5.1", title: "Interfaz de Gestión de API Keys", tasks: [{ description: "Crear UI para que los socios gestionen sus credenciales de Verifacti.", owner: "gemini" }], status: "pendiente" },
            { id: "5.2", title: "Documentación para Socios", tasks: [{ description: "Redactar la documentación interna sobre la funcionalidad Veri*factu.", owner: "manual" }], status: "pendiente" },
            { id: "5.3", title: "Pruebas de Carga", tasks: [{ description: "Realizar pruebas de estrés en la capa de servicio Verifacti.", owner: "manual" }], status: "pendiente" },
        ],
    },
];

const StatusIcon = ({ status }: { status: string }) => {
  switch (status) {
    case "completado":
      return <CheckCircle2 className="h-5 w-5 text-green-500" />;
    case "en_progreso":
      return <Clock className="h-5 w-5 text-yellow-500" />;
    default:
      return <Circle className="h-5 w-5 text-gray-400" />;
  }
};

const OwnerBadge = ({ owner }: { owner: string }) => {
  const isManual = owner === 'manual';
  return (
    <Badge variant={isManual ? "destructive" : "secondary"} className="flex items-center gap-1 w-fit">
      {isManual ? <User className="h-3 w-3" /> : <Bot className="h-3 w-3" />}
      <span>{isManual ? "Manual" : "Gemini"}</span>
    </Badge>
  );
};


export default function RoadmapPage() {
  return (
    <div className="flex flex-col items-center min-h-screen w-full bg-background">
      <Header />
      <main className="w-full max-w-6xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-primary">Hoja de Ruta del Proyecto</h1>
          <p className="text-lg text-muted-foreground mt-2">Cumplimiento Veri*factu con Integración de Verifacti</p>
        </div>

        <div className="space-y-6">
          {roadmapData.map((phaseData, index) => (
            <Card key={index} className="bg-card/60">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-2xl">
                  <Milestone className="h-6 w-6 text-accent"/>
                  {phaseData.phase}
                </CardTitle>
                <CardDescription>{phaseData.objective}</CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {phaseData.requirements.map((req) => (
                    <AccordionItem value={`item-${req.id}`} key={req.id}>
                      <AccordionTrigger>
                        <div className="flex items-center gap-4 w-full">
                            <StatusIcon status={req.status} />
                            <span className="font-semibold text-base">{req.id} - {req.title}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pl-10">
                        <ul className="list-disc space-y-3 pl-5">
                            {req.tasks.map((task, taskIndex) => (
                                <li key={taskIndex} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                    <span className="text-muted-foreground">{task.description}</span>
                                    <OwnerBadge owner={task.owner} />
                                </li>
                            ))}
                        </ul>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
