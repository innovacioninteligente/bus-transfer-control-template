"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Ban, CheckCircle, CircleDot, Loader2, XCircle } from "lucide-react";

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
import { useToast } from "@/hooks/use-toast";
import type { Invoice } from "@/backend/invoice/domain/entities";
import { cancelInvoiceAction } from "@/app/actions/invoice.actions";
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

  const handleCancel = async (invoiceId: string, issuerId: string) => {
    setCancellingId(invoiceId);
    try {
      const result = await cancelInvoiceAction(invoiceId, issuerId);
      if (result.success) {
        toast({
          title: "Invoice Cancelled",
          description: "The invoice has been successfully cancelled.",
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
      | undefined;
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
                <TableCell>{invoice.customer.name}</TableCell>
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
                <TableCell className="text-right">
                  {invoice.status === "issued" && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={cancellingId === invoice.id}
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
                            This action will cancel the invoice and send a
                            cancellation record to Verifacti. This cannot be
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
  );
}
