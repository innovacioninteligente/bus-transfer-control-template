
"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { CalendarIcon, Loader2, PlusCircle, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { format, toDate } from "date-fns";
import { rectifyInvoiceFormSchema, type RectifyInvoiceFormValues } from "@/lib/schemas";
import { createInvoiceAction } from "@/app/actions/invoice.actions";
import { useToast } from "@/hooks/use-toast";
import type { Invoice, Issuer, Customer } from "@/backend/invoice/domain/entities";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

// Define a more specific type for the original invoice prop
type OriginalInvoiceProp = Omit<Invoice, 'issueDate' | 'dueDate' > & {
  issueDate: string;
  dueDate: string;
  issuer: Issuer;
  customer: Customer;
};
interface RectifyInvoiceFormProps {
    originalInvoice: OriginalInvoiceProp;
}

export function RectifyInvoiceForm({ originalInvoice }: RectifyInvoiceFormProps) {
  const { toast } = useToast();
  const form = useForm<RectifyInvoiceFormValues>({
    resolver: zodResolver(rectifyInvoiceFormSchema),
    defaultValues: {
      // Issuer and customer are read-only and come from the original invoice
      issuer: originalInvoice.issuer,
      customer: originalInvoice.customer || { name: 'N/A' },
      
      // New details for the rectifying invoice
      issueDate: new Date(),
      dueDate: new Date(new Date().setDate(new Date().getDate() + 30)),
      invoiceNumber: `R-${originalInvoice.invoiceNumber}`,
      invoiceType: 'R1',
      
      // Lines start empty for the user to fill
      lines: [],

      // Rectification-specific fields
      tipo_rectificativa: 'S', // Default to Substitution
      facturas_rectificadas: [{
        serie: originalInvoice.invoiceNumber.split('-')[0] || '',
        numero: originalInvoice.invoiceNumber,
        fecha_expedicion: format(toDate(originalInvoice.issueDate), "dd-MM-yyyy"),
      }],
      importe_rectificativa: {
          base_rectificada: 0,
          cuota_rectificada: 0,
      },
    },
  });
  
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "lines",
  });

  const tipoRectificativa = useWatch({
    control: form.control,
    name: "tipo_rectificativa",
  });

  const lines = useWatch({
    control: form.control,
    name: "lines",
  });
  
  const { formState: { isSubmitting } } = form;

  // Auto-calculate totals for substitution method when lines change
  useEffect(() => {
    if (tipoRectificativa === 'S') {
        const newSubtotal = lines.reduce((acc, line) => {
            const quantity = parseFloat(String(line.quantity)) || 0;
            const unitPrice = parseFloat(String(line.unitPrice)) || 0;
            return acc + (quantity * unitPrice);
        }, 0);

        const newTotalTax = lines.reduce((acc, line) => {
            const quantity = parseFloat(String(line.quantity)) || 0;
            const unitPrice = parseFloat(String(line.unitPrice)) || 0;
            const taxRate = parseFloat(String(line.taxRate)) || 0;
            return acc + (quantity * unitPrice * taxRate);
        }, 0);
      
      form.setValue('importe_rectificativa.base_rectificada', parseFloat(newSubtotal.toFixed(2)));
      form.setValue('importe_rectificativa.cuota_rectificada', parseFloat(newTotalTax.toFixed(2)));
    }
  }, [lines, tipoRectificativa, form]);

  async function onSubmit(values: RectifyInvoiceFormValues) {
    console.log('Rectification Payload:', values);
    const result = await createInvoiceAction(values);

    if (result.success) {
      toast({
        title: "Rectifying Invoice Created",
        description: `Successfully registered rectifying invoice with Verifacti. ID: ${result.invoiceId}`,
      });
      // Consider redirecting to the new invoice or the invoices list page
    } else {
      toast({
        variant: "destructive",
        title: "Invoice Registration Failed",
        description: result.error || "An unknown error occurred.",
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Card className="shadow-lg bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-3xl">Rectify Invoice</CardTitle>
            <CardDescription>
              Creating a rectifying invoice for original invoice: <span className="font-mono text-primary">{originalInvoice.invoiceNumber}</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="space-y-4 rounded-lg border p-4 bg-background/50">
                 <h3 className="text-lg font-semibold">Rectification Details</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                        control={form.control}
                        name="invoiceType"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Rectification Invoice Type</FormLabel>
                            <FormControl>
                                <RadioGroup
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                className="flex flex-col space-y-1"
                                >
                                <FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="R1" /></FormControl><FormLabel className="font-normal">R1 - Art 80.1, 80.2</FormLabel></FormItem>
                                <FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="R2" /></FormControl><FormLabel className="font-normal">R2 - Art 80.3</FormLabel></FormItem>
                                <FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="R3" /></FormControl><FormLabel className="font-normal">R3 - Art 80.4</FormLabel></FormItem>
                                <FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="R4" /></FormControl><FormLabel className="font-normal">R4 - Other</FormLabel></FormItem>
                                <FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="R5" /></FormControl><FormLabel className="font-normal">R5 - Simplified</FormLabel></FormItem>
                                </RadioGroup>
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    <FormField
                        control={form.control}
                        name="tipo_rectificativa"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Rectification Method</FormLabel>
                             <FormControl>
                                <RadioGroup
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                className="flex flex-col space-y-1"
                                >
                                <FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="S" /></FormControl><FormLabel className="font-normal">By Substitution (replaces the old invoice)</FormLabel></FormItem>
                                <FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="I" /></FormControl><FormLabel className="font-normal">By Differences (adds or subtracts amounts)</FormLabel></FormItem>
                                </RadioGroup>
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                 </div>
            </div>

            <Separator />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Issuer Details (read-only) */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Issuer (Read-only)</h3>
                <Input value={originalInvoice.issuer.name} readOnly disabled />
                <Input value={originalInvoice.issuer.taxId} readOnly disabled />
                <Input value={originalInvoice.issuer.address} readOnly disabled />
              </div>

              {/* Customer Details (read-only) */}
               <div className="space-y-4">
                <h3 className="text-lg font-semibold">Customer (Read-only)</h3>
                <Input value={originalInvoice.customer?.name || 'N/A'} readOnly disabled />
                <Input value={originalInvoice.customer?.taxId || originalInvoice.customer?.id_otro?.id || ''} readOnly disabled />
                <Input value={originalInvoice.customer?.email || ''} readOnly disabled />
              </div>
            </div>

            <Separator />

            {/* Original Invoice Summary */}
            <div className="space-y-4 rounded-lg border p-4 bg-background/50">
              <h3 className="text-lg font-semibold">Original Invoice Summary</h3>
              <div className="grid grid-cols-3 gap-4">
                <FormItem>
                  <FormLabel>Original Subtotal</FormLabel>
                  <FormControl>
                    <Input value={originalInvoice.subtotal.toFixed(2)} readOnly disabled />
                  </FormControl>
                </FormItem>
                <FormItem>
                  <FormLabel>Original Tax</FormLabel>
                  <FormControl>
                    <Input value={originalInvoice.totalTax.toFixed(2)} readOnly disabled />
                  </FormControl>
                </FormItem>
                <FormItem>
                  <FormLabel>Original Total</FormLabel>
                  <FormControl>
                    <Input value={originalInvoice.totalAmount.toFixed(2)} readOnly disabled />
                  </FormControl>
                </FormItem>
              </div>
            </div>


            {/* Invoice Details */}
            <div className="space-y-4">
               <h3 className="text-lg font-semibold">New Invoice Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField control={form.control} name="invoiceNumber" render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Invoice Number</FormLabel>
                    <FormControl><Input placeholder="R-2024-0001" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}/>
                 <FormField control={form.control} name="issueDate" render={({ field }) => (
                  <FormItem className="flex flex-col pt-2"><FormLabel>Issue Date</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>{field.value ? format(field.value, "PPP") : <span>Pick a date</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>
                )}/>
                <FormField control={form.control} name="dueDate" render={({ field }) => (
                  <FormItem className="flex flex-col pt-2"><FormLabel>Due Date</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>{field.value ? format(field.value, "PPP") : <span>Pick a date</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>
                )}/>
              </div>
            </div>
            
            <Separator />

            {/* Line Items Section */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Corrected Line Items</h3>
                <FormDescription>
                    {tipoRectificativa === 'S'
                     ? "Enter the new, full line items for the replacement invoice."
                     : "Enter the items that represent the difference from the original invoice (use negative values to subtract)."
                    }
                </FormDescription>
                <div className="space-y-4">
                  {fields.map((field, index) => (
                    <div key={field.id} className="flex items-start gap-4 p-4 border rounded-lg bg-background/50">
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 flex-grow">
                        <FormField control={form.control} name={`lines.${index}.description`} render={({ field }) => (<FormItem className="col-span-12 sm:col-span-5"><FormLabel className="sr-only">Description</FormLabel><FormControl><Input placeholder="Item Description" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                        <FormField control={form.control} name={`lines.${index}.quantity`} render={({ field }) => (<FormItem className="col-span-4 sm:col-span-2"><FormLabel className="sr-only">Quantity</FormLabel><FormControl><Input type="number" placeholder="Qty" {...field} onChange={e => field.onChange(parseFloat(e.target.value))} /></FormControl><FormMessage /></FormItem>)}/>
                        <FormField control={form.control} name={`lines.${index}.unitPrice`} render={({ field }) => (<FormItem className="col-span-4 sm:col-span-2"><FormLabel className="sr-only">Unit Price</FormLabel><FormControl><Input type="number" placeholder="Price" {...field} onChange={e => field.onChange(parseFloat(e.target.value))} /></FormControl><FormMessage /></FormItem>)}/>
                         <FormField control={form.control} name={`lines.${index}.taxRate`} render={({ field }) => (<FormItem className="col-span-4 sm:col-span-2"><FormLabel className="sr-only">Tax Rate</FormLabel><FormControl><Input type="number" step="0.01" placeholder="Tax (0.21)" {...field} onChange={e => field.onChange(parseFloat(e.target.value))} /></FormControl><FormMessage /></FormItem>)}/>
                      </div>
                      <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive mt-1"><Trash2 className="h-4 w-4" /><span className="sr-only">Remove item</span></Button>
                    </div>
                  ))}
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => append({ description: "", quantity: 1, unitPrice: 0, taxRate: 0.21 })}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Item
                </Button>
            </div>
            
            {/* Display totals for substitution type */}
            {tipoRectificativa === 'S' && (
                 <div className="space-y-4 rounded-lg border p-4 bg-background/50">
                    <h3 className="text-lg font-semibold">New Totals for Substitution</h3>
                    <FormDescription>
                        Totals are auto-calculated from the line items above but can be manually adjusted. These fields are required by the API for a substitution.
                    </FormDescription>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                        <FormField
                            control={form.control}
                            name="importe_rectificativa.base_rectificada"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>New Subtotal</FormLabel>
                                    <FormControl><Input type="number" {...field} onChange={field.onChange} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="importe_rectificativa.cuota_rectificada"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>New Total Tax</FormLabel>
                                    <FormControl><Input type="number" {...field} onChange={field.onChange} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                     </div>
                 </div>
            )}

          </CardContent>
          <CardFooter>
            <Button type="submit" size="lg" className="w-full md:w-auto bg-accent text-accent-foreground hover:bg-accent/90" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Rectifying Invoice
            </Button>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}
