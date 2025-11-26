"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { CalendarIcon, Loader2, PlusCircle, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { invoiceFormSchema, type InvoiceFormValues } from "@/lib/schemas";
import { createInvoiceAction } from "@/app/actions/invoice.actions";
import { useToast } from "@/hooks/use-toast";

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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const CustomerForm = ({ control }: { control: any }) => {
    const invoiceType = useWatch({
        control,
        name: "invoiceType",
    });

    if (invoiceType === 'F2') {
        return null;
    }

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold">Customer</h3>
             <FormField control={control} name="customer.name" render={({ field }) => (
              <FormItem>
                <FormLabel>Customer Name</FormLabel>
                <FormControl><Input placeholder="Customer's Name" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}/>
            <FormField control={control} name="customer.taxId" render={({ field }) => (
              <FormItem>
                <FormLabel>Tax ID (NIF)</FormLabel>
                <FormControl><Input placeholder="A87654321" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}/>
            <p className="text-sm text-muted-foreground text-center">or</p>
            <div className="space-y-2 rounded-md border p-4">
                <h4 className="font-medium">Alternative ID</h4>
                 <FormField control={control} name="customer.id_otro.codigo_pais" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Country Code</FormLabel>
                    <FormControl><Input placeholder="DE" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}/>
                <FormField control={control} name="customer.id_otro.id_type" render={({ field }) => (
                  <FormItem>
                    <FormLabel>ID Type</FormLabel>
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select an ID type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="02">VIES</SelectItem>
                          <SelectItem value="03">Passport</SelectItem>
                          <SelectItem value="04">Official ID (Country)</SelectItem>
                          <SelectItem value="05">Residence Certificate</SelectItem>
                          <SelectItem value="06">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    <FormMessage />
                  </FormItem>
                )}/>
                <FormField control={control} name="customer.id_otro.id" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Identifier</FormLabel>
                        <FormControl><Input placeholder="F8624KW3J6" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
            </div>
            <FormField control={control} name="customer.email" render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl><Input placeholder="customer@example.com" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}/>
        </div>
    )
}

export function InvoiceForm() {
  const { toast } = useToast();
  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      issuer: { taxId: "B75777847", name: "Empresa de prueba SL", address: "Calle Mayor, 16, 28013 Madrid" },
      customer: { taxId: "A87654321", name: "Client Corp", email: "contact@clientcorp.com" },
      invoiceNumber: `2024-${String(Math.floor(Math.random() * 9000) + 1000).padStart(4, '0')}`,
      issueDate: new Date(),
      dueDate: new Date(new Date().setDate(new Date().getDate() + 30)),
      lines: [{ description: "Web Development Services", quantity: 10, unitPrice: 100, taxRate: 0.21 }],
      invoiceType: 'F1',
    },
  });
  
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "lines",
  });
  
  const { isSubmitting } = form.formState;

  async function onSubmit(values: InvoiceFormValues) {
    const result = await createInvoiceAction(values);

    if (result.success) {
      toast({
        title: "Invoice Registration Success",
        description: `Successfully registered invoice with Verifacti. ID: ${result.invoiceId}`,
      });
      form.reset({
        ...form.getValues(),
        invoiceNumber: `2024-${String(Math.floor(Math.random() * 9000) + 1000).padStart(4, '0')}`,
        lines: [{ description: "", quantity: 1, unitPrice: 0, taxRate: 0.21 }],
      });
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
            <CardTitle className="text-3xl">Create New Invoice</CardTitle>
            <CardDescription>
              Fill in the details below to create a new Veri*factu compliant invoice. To test the error handling, use 'INVALID_NIF' as the customer's Tax ID.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Issuer</h3>
                <FormField control={form.control} name="issuer.name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company Name</FormLabel>
                    <FormControl><Input placeholder="Your Company Name" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}/>
                <FormField control={form.control} name="issuer.taxId" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tax ID (NIF)</FormLabel>
                    <FormControl><Input placeholder="B12345678" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}/>
                <FormField control={form.control} name="issuer.address" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl><Input placeholder="Street, City, Country" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}/>
              </div>
              <CustomerForm control={form.control} />
            </div>

            <Separator />

            <div className="space-y-4">
               <h3 className="text-lg font-semibold">Invoice Details</h3>
                 <FormField
                    control={form.control}
                    name="invoiceType"
                    render={({ field }) => (
                        <FormItem className="space-y-3">
                        <FormLabel>Invoice Type</FormLabel>
                        <FormControl>
                            <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex flex-col space-y-1"
                            >
                            <FormItem className="flex items-center space-x-3 space-y-0">
                                <FormControl>
                                <RadioGroupItem value="F1" />
                                </FormControl>
                                <FormLabel className="font-normal">
                                 F1 - Normal Invoice
                                </FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0">
                                <FormControl>
                                <RadioGroupItem value="F2" />
                                </FormControl>
                                <FormLabel className="font-normal">
                                 F2 - Simplified Invoice (no customer data)
                                </FormLabel>
                            </FormItem>
                            </RadioGroup>
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField control={form.control} name="invoiceNumber" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Invoice Number</FormLabel>
                    <FormControl><Input placeholder="2024-0001" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}/>
                 <FormField control={form.control} name="issueDate" render={({ field }) => (
                  <FormItem className="flex flex-col pt-2">
                    <FormLabel>Issue Date</FormLabel>
                    <Popover><PopoverTrigger asChild>
                      <FormControl>
                        <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                          {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                    </PopoverContent></Popover>
                    <FormMessage />
                  </FormItem>
                )}/>
                <FormField control={form.control} name="dueDate" render={({ field }) => (
                  <FormItem className="flex flex-col pt-2">
                    <FormLabel>Due Date</FormLabel>
                     <Popover><PopoverTrigger asChild>
                      <FormControl>
                        <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                          {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                    </PopoverContent></Popover>
                    <FormMessage />
                  </FormItem>
                )}/>
              </div>
            </div>
            
            <Separator />

            {/* Line Items Section */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Line Items</h3>
                <div className="space-y-4">
                  {fields.map((field, index) => (
                    <div key={field.id} className="flex items-start gap-4 p-4 border rounded-lg bg-background/50">
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 flex-grow">
                        <FormField control={form.control} name={`lines.${index}.description`} render={({ field }) => (
                          <FormItem className="col-span-12 sm:col-span-5">
                            <FormLabel className="sr-only">Description</FormLabel>
                            <FormControl><Input placeholder="Item Description" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}/>
                        <FormField control={form.control} name={`lines.${index}.quantity`} render={({ field }) => (
                           <FormItem className="col-span-4 sm:col-span-2">
                            <FormLabel className="sr-only">Quantity</FormLabel>
                            <FormControl><Input type="number" placeholder="Qty" {...field} onChange={e => field.onChange(e.target.value === '' ? 0 : parseFloat(e.target.value))} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}/>
                        <FormField control={form.control} name={`lines.${index}.unitPrice`} render={({ field }) => (
                          <FormItem className="col-span-4 sm:col-span-2">
                             <FormLabel className="sr-only">Unit Price</FormLabel>
                            <FormControl><Input type="number" placeholder="Price" {...field} onChange={e => field.onChange(e.target.value === '' ? 0 : parseFloat(e.target.value))} /></FormControl>
                             <FormMessage />
                          </FormItem>
                        )}/>
                         <FormField control={form.control} name={`lines.${index}.taxRate`} render={({ field }) => (
                          <FormItem className="col-span-4 sm:col-span-2">
                             <FormLabel className="sr-only">Tax Rate</FormLabel>
                            <FormControl><Input type="number" step="0.01" placeholder="Tax (0.21)" {...field} onChange={e => field.onChange(e.target.value === '' ? 0 : parseFloat(e.target.value))} /></FormControl>
                             <FormMessage />
                          </FormItem>
                        )}/>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => remove(index)} className="shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive mt-1">
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Remove item</span>
                      </Button>
                    </div>
                  ))}
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => append({ description: "", quantity: 1, unitPrice: 0, taxRate: 0.21 })}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Item
                </Button>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" size="lg" className="w-full md:w-auto bg-accent text-accent-foreground hover:bg-accent/90" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create and Issue Invoice
            </Button>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}
