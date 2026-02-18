
"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { EquipmentEntry } from "@/lib/types";

const formSchema = z.object({
  date: z.date({
    required_error: "La date est requise.",
  }),
  equipmentType: z.string().min(1, "Type d'équipement requis."),
  serialNumber: z.string().min(1, "Numéro de série requis."),
  observedIssue: z.string().min(1, "Panne observée requise."),
  department: z.string().min(1, "Service / Direction requis."),
  technicianFinding: z.string().min(1, "Panne constatée par le maintenancier requise."),
  status: z.enum(['En service', 'En panne', 'En maintenance', 'Réformé']),
  // Optional follow-up fields
  resolvedIssue: z.string().optional(),
  resolutionDate: z.date().optional().nullable(),
  postMaintenanceStatus: z.enum(['En service', 'En panne', 'En maintenance', 'Réformé']).optional(),
});

interface EquipmentFormProps {
  initialData?: EquipmentEntry;
  onSubmit: (data: Omit<EquipmentEntry, 'id'>) => void;
  onCancel: () => void;
}

export function EquipmentForm({ initialData, onSubmit, onCancel }: EquipmentFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: initialData ? new Date(initialData.date) : new Date(),
      equipmentType: initialData?.equipmentType || "",
      serialNumber: initialData?.serialNumber || "",
      observedIssue: initialData?.observedIssue || "",
      department: initialData?.department || "",
      technicianFinding: initialData?.technicianFinding || "",
      status: initialData?.status || "En service",
      resolvedIssue: initialData?.resolvedIssue || "",
      resolutionDate: initialData?.resolutionDate ? new Date(initialData.resolutionDate) : null,
      postMaintenanceStatus: initialData?.postMaintenanceStatus || undefined,
    },
  });

  const handleSubmit = (values: z.infer<typeof formSchema>) => {
    onSubmit({
      ...values,
      date: values.date.toISOString(),
      resolutionDate: values.resolutionDate ? values.resolutionDate.toISOString() : undefined,
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Informations Générales</h3>
          </div>
          
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Date d'entrée</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Choisir une date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) =>
                        date > new Date() || date < new Date("1900-01-01")
                      }
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>État initial</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner l'état" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="En service">En service</SelectItem>
                    <SelectItem value="En panne">En panne</SelectItem>
                    <SelectItem value="En maintenance">En maintenance</SelectItem>
                    <SelectItem value="Réformé">Réformé</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="equipmentType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Type d'équipement</FormLabel>
                <FormControl>
                  <Input placeholder="ex: PC Portable, Imprimante..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="serialNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Numéro de série</FormLabel>
                <FormControl>
                  <Input placeholder="SN-XXXXXXX" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="department"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Service / Direction</FormLabel>
                <FormControl>
                  <Input placeholder="ex: Service Informatique, RH..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="observedIssue"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Panne observée</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Décrivez la panne signalée par l'utilisateur..."
                    className="resize-none"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="technicianFinding"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Diagnostic du technicien</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Panne constatée par le maintenancier..."
                    className="resize-none"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="md:col-span-2 pt-4">
            <Separator className="mb-4" />
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Suivi et Résolution</h3>
          </div>

          <FormField
            control={form.control}
            name="resolvedIssue"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Problème résolu</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Détails de la résolution..."
                    className="resize-none"
                    {...field}
                  />
                </FormControl>
                <FormDescription>Expliquez comment le problème a été réglé.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="resolutionDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Date de résolution</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Choisir une date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value || undefined}
                      onSelect={field.onChange}
                      disabled={(date) =>
                        date > new Date() || date < new Date("1900-01-01")
                      }
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="postMaintenanceStatus"
            render={({ field }) => (
              <FormItem>
                <FormLabel>État après maintenance</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner l'état final" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="En service">En service</SelectItem>
                    <SelectItem value="En panne">En panne</SelectItem>
                    <SelectItem value="En maintenance">En maintenance</SelectItem>
                    <SelectItem value="Réformé">Réformé</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onCancel}>
            Annuler
          </Button>
          <Button type="submit" className="bg-primary hover:bg-primary/90">
            {initialData ? "Mettre à jour" : "Valider"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
