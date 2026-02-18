"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { CalendarIcon, Clock } from "lucide-react";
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
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2 flex items-center gap-2">
            <div className="h-8 w-1 bg-primary rounded-full" />
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Informations Générales</h3>
          </div>
          
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel className="text-foreground/80 font-semibold mb-1">Date d'entrée</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal border-input hover:border-primary/50 transition-colors h-11 rounded-xl",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        <span className="flex-1">
                          {field.value ? (
                            format(field.value, "PPP", { locale: fr })
                          ) : (
                            <span>Choisir une date</span>
                          )}
                        </span>
                        <CalendarIcon className="ml-2 h-4 w-4 text-primary opacity-70" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 border-none shadow-2xl rounded-2xl overflow-hidden" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      locale={fr}
                      disabled={(date) =>
                        date > new Date() || date < new Date("1900-01-01")
                      }
                      initialFocus
                      className="bg-white"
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
                <FormLabel className="text-foreground/80 font-semibold mb-1">État initial</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="h-11 border-input hover:border-primary/50 transition-colors rounded-xl">
                      <SelectValue placeholder="Sélectionner l'état" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="rounded-xl">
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
                <FormLabel className="text-foreground/80 font-semibold mb-1">Type d'équipement</FormLabel>
                <FormControl>
                  <Input placeholder="ex: PC Portable, Imprimante..." className="h-11 border-input hover:border-primary/50 transition-colors rounded-xl" {...field} />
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
                <FormLabel className="text-foreground/80 font-semibold mb-1">Numéro de série</FormLabel>
                <FormControl>
                  <Input placeholder="SN-XXXXXXX" className="h-11 border-input hover:border-primary/50 transition-colors font-mono rounded-xl" {...field} />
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
                <FormLabel className="text-foreground/80 font-semibold mb-1">Service / Direction</FormLabel>
                <FormControl>
                  <Input placeholder="ex: Service Informatique, RH..." className="h-11 border-input hover:border-primary/50 transition-colors rounded-xl" {...field} />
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
                <FormLabel className="text-foreground/80 font-semibold mb-1">Panne observée</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Décrivez la panne signalée par l'utilisateur..."
                    className="min-h-[100px] border-input hover:border-primary/50 transition-colors resize-none rounded-xl"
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
                <FormLabel className="text-foreground/80 font-semibold mb-1">Diagnostic du technicien</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Panne constatée par le maintenancier..."
                    className="min-h-[100px] border-input hover:border-primary/50 transition-colors resize-none rounded-xl"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="md:col-span-2 mt-4 flex items-center gap-2">
            <div className="h-8 w-1 bg-accent rounded-full" />
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Suivi et Résolution</h3>
          </div>

          <FormField
            control={form.control}
            name="resolvedIssue"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="text-foreground/80 font-semibold mb-1">Problème résolu</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Détails de la résolution..."
                    className="min-h-[100px] border-input hover:border-accent/50 transition-colors resize-none rounded-xl"
                    {...field}
                  />
                </FormControl>
                <FormDescription className="flex items-center gap-1.5 text-xs">
                  <Clock className="h-3 w-3" /> Expliquez comment le problème a été réglé.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="resolutionDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel className="text-foreground/80 font-semibold mb-1">Date de résolution</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal border-input hover:border-accent/50 transition-colors h-11 rounded-xl",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        <span className="flex-1">
                          {field.value ? (
                            format(field.value, "PPP", { locale: fr })
                          ) : (
                            <span>Choisir une date</span>
                          )}
                        </span>
                        <CalendarIcon className="ml-2 h-4 w-4 text-accent opacity-70" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 border-none shadow-2xl rounded-2xl overflow-hidden" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value || undefined}
                      onSelect={field.onChange}
                      locale={fr}
                      disabled={(date) =>
                        date > new Date() || date < new Date("1900-01-01")
                      }
                      initialFocus
                      className="bg-white"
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
                <FormLabel className="text-foreground/80 font-semibold mb-1">État après maintenance</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="h-11 border-input hover:border-accent/50 transition-colors rounded-xl">
                      <SelectValue placeholder="Sélectionner l'état final" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="rounded-xl">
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

        <div className="flex justify-end gap-3 pt-8">
          <Button type="button" variant="ghost" onClick={onCancel} className="px-6 rounded-lg font-semibold hover:bg-muted">
            Annuler
          </Button>
          <Button type="submit" className="bg-primary hover:bg-primary/90 text-white px-8 rounded-lg font-bold shadow-lg shadow-primary/20 transition-all hover:translate-y-[-1px]">
            {initialData ? "Mettre à jour" : "Valider l'enregistrement"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
