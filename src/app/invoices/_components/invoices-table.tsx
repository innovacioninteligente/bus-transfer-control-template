"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Ban, CheckCircle, CircleDot, FilePenLine, Loader2, QrCode, RefreshCw, XCircle } from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import type { Invoice } from "@/backend/invoice/domain/entities";
import { cancelInvoiceAction, checkInvoiceStatusAction } from "@/app/actions/invoice.actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { InvoicePDFDownloader } from "@/components/features/invoice/invoice-pdf-downloader";


type InvoiceWithSerializedDates = Invoice & {
  issueDate: string;
  dueDate: string;
};

interface InvoicesTableProps {
  invoices: InvoiceWithSerializedDates[];
}

export function InvoicesTable({ invoices }: InvoicesTableProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [cancellingId, setCancellingId] = React.useState<string | null>(null);
  const [checkingStatusId, setCheckingStatusId] = React.useState<string | null>(null);

  const handleCancel = async (invoiceId: string, issuerId: string) => {
    setCancellingId(invoiceId);
    try {
      const result = await cancelInvoiceAction(invoiceId, issuerId);
      if (result.success) {
        toast({
          title: "Invoice Cancellation Sent",
          description: "The invoice cancellation has been queued in Verifacti.",
        });
        router.refresh(); // Re-fetch data on the server and re-render
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Cancellation Failed",
        description:
          error instanceof Error ? error.message : "An unknown error occurred.",
      });
    } finally {
      setCancellingId(null);
    }
  };

  const handleCheckStatus = async (invoiceId: string) => {
    setCheckingStatusId(invoiceId);
    try {
      const result = await checkInvoiceStatusAction(invoiceId);
      if (result.success) {
        toast({
          title: "Status Updated",
          description: `Invoice status is now: ${result.newStatus}`,
        });
        router.refresh();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
       console.error(error);
      toast({
        variant: "destructive",
        title: "Status Check Failed",
        description:
          error instanceof Error ? error.message : "An unknown error occurred.",
      });
    } finally {
      setCheckingStatusId(null);
    }
  }

  const StatusBadge = ({
    status,
  }: {
    status: "draft" | "issued" | "cancelled";
  }) => {
    switch (status) {
      case "issued":
        return <Badge variant="secondary">Issued</Badge>;
      case "cancelled":
        return (
          <Badge variant="destructive" className="bg-red-700">
            Cancelled
          </Badge>
        );
      default:
        return <Badge variant="outline">Draft</Badge>;
    }
  };

  const AEATStatusBadge = ({
    status,
  }: {
    status:
      | "PENDING"
      | "ACCEPTED"
      | "REJECTED"
      | "CANCELLED"
      | "CANCELLATION_REJECTED"
      | undefined
      | null;
  }) => {
    switch (status) {
      case "ACCEPTED":
        return (
          <Badge className="bg-green-600 hover:bg-green-700">
            <CheckCircle className="mr-1 h-3 w-3" /> Accepted
          </Badge>
        );
      case "REJECTED":
        return (
          <Badge variant="destructive">
            <XCircle className="mr-1 h-3 w-3" /> Rejected
          </Badge>
        );
      case "CANCELLED":
        return (
          <Badge className="bg-orange-600 hover:bg-orange-700">
            <Ban className="mr-1 h-3 w-3" /> Cancelled
          </Badge>
        );
      case "CANCELLATION_REJECTED":
        return (
          <Badge variant="destructive">
             <Ban className="mr-1 h-3 w-3" /> Cancel Rejected
          </Badge>
        );
      case "PENDING":
      default:
        return (
          <Badge variant="outline">
            <CircleDot className="mr-1 h-3 w-3" /> Pending
          </Badge>
        );
    }
  };

  return (
    <TooltipProvider>
      <div className="rounded-lg border bg-card/80">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Number</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Issue Date</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-center">AEAT Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-10">
                  No invoices found.
                </TableCell>
              </TableRow>
            ) : (
              invoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell className="font-medium">
                    {invoice.invoiceNumber}
                  </TableCell>
                  <TableCell>{invoice.customer?.name || "N/A"}</TableCell>
                  <TableCell>
                    {format(new Date(invoice.issueDate), "MMM dd, yyyy")}
                  </TableCell>
                  <TableCell className="text-right">
                    {new Intl.NumberFormat("es-ES", {
                      style: "currency",
                      currency: "EUR",
                    }).format(invoice.totalAmount)}
                  </TableCell>
                  <TableCell className="text-center">
                    <StatusBadge status={invoice.status} />
                  </TableCell>
                  <TableCell className="text-center">
                    <AEATStatusBadge status={invoice.aeatStatus} />
                  </TableCell>
                  <TableCell className="text-right space-x-1">
                    <InvoicePDFDownloader invoice={invoice as any} />
                    {invoice.verifactiId && invoice.qrCodeContent && (
                       <Dialog>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <QrCode className="h-4 w-4" />
                                <span className="sr-only">Show Verifacti Details</span>
                              </Button>
                            </DialogTrigger>
                          </TooltipTrigger>
                          <TooltipContent><p>Show Verifacti QR and ID</p></TooltipContent>
                        </Tooltip>
                        <DialogContent className="sm:max-w-md">
                          <DialogHeader>
                            <DialogTitle>Verifacti Registration Details</DialogTitle>
                            <DialogDescription>
                              This QR code can be used to verify the invoice registration with the AEAT.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="flex flex-col items-center justify-center space-y-4">
                            <Image
                              src={invoice.qrCodeContent}
                              alt="Verifacti QR Code"
                              width={256}
                              height={256}
                              className="rounded-lg"
                            />
                            <div className="space-y-1 text-center">
                              <p className="text-sm font-medium text-muted-foreground">Verifacti UUID</p>
                              <p className="text-xs font-mono break-all rounded bg-muted px-2 py-1">{invoice.verifactiId}</p>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                     {invoice.aeatStatus !== 'ACCEPTED' && invoice.aeatStatus !== 'CANCELLED' && (
                       <Tooltip>
                        <TooltipTrigger asChild>
                           <Button 
                              variant="ghost" 
                              size="icon"
                              disabled={checkingStatusId === invoice.id}
                              onClick={() => handleCheckStatus(invoice.id!)}
                            >
                              {checkingStatusId === invoice.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <RefreshCw className="h-4 w-4" />
                              )}
                              <span className="sr-only">Check Status</span>
                           </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Check Status with Verifacti</p>
                        </TooltipContent>
                      </Tooltip>
                    )}
                    {invoice.aeatStatus === 'ACCEPTED' && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                             <Button asChild variant="ghost" size="icon">
                                <Link href={`/invoices/${invoice.id}/rectify`}>
                                  <FilePenLine className="h-4 w-4" />
                                  <span className="sr-only">Rectify Invoice</span>
                                </Link>
                              </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Rectify Invoice</p>
                          </TooltipContent>
                        </Tooltip>
                    )}
                    {invoice.status === "issued" && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="destructive"
                            size="sm"
                            disabled={cancellingId === invoice.id || invoice.aeatStatus === 'CANCELLED'}
                          >
                            {cancellingId === invoice.id ? (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                              <Ban className="mr-2 h-4 w-4" />
                            )}
                            Cancel
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action will send a cancellation record to Verifacti. This cannot be
                              undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Back</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() =>
                                handleCancel(invoice.id!, invoice.issuerId)
                              }
                              className="bg-destructive hover:bg-destructive/90"
                            >
                              Yes, Cancel Invoice
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </TooltipProvider>
  );
}
