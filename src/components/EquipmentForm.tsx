"use client"

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { CalendarIcon, Clock, ChevronDown } from "lucide-react";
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
  const [datePopoverOpen, setDatePopoverOpen] = useState(false);
  const [resDatePopoverOpen, setResDatePopoverOpen] = useState(false);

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
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8 py-4 px-1">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2 flex items-center gap-3 mb-2">
            <div className="h-8 w-1.5 bg-primary rounded-full shadow-sm" />
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Informations Générales</h3>
          </div>
          
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel className="text-slate-700 font-bold mb-1.5 ml-1">Date d'entrée</FormLabel>
                <Popover open={datePopoverOpen} onOpenChange={setDatePopoverOpen}>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-4 text-left font-medium border-slate-200 hover:border-primary hover:bg-slate-50 transition-all h-12 rounded-xl shadow-sm",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-3 h-5 w-5 text-primary" />
                        <span className="flex-1">
                          {field.value ? (
                            format(field.value, "PPP", { locale: fr })
                          ) : (
                            <span>Choisir une date</span>
                          )}
                        </span>
                        <ChevronDown className="ml-2 h-4 w-4 opacity-30" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 border-none shadow-2xl rounded-2xl overflow-hidden" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={(date) => {
                        field.onChange(date);
                        setDatePopoverOpen(false);
                      }}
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
                <FormLabel className="text-slate-700 font-bold mb-1.5 ml-1">État initial</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="h-12 border-slate-200 hover:border-primary transition-all rounded-xl shadow-sm focus:ring-primary/20">
                      <SelectValue placeholder="Sélectionner l'état" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="rounded-xl border-slate-100 shadow-xl">
                    <SelectItem value="En service" className="py-2.5 rounded-lg focus:bg-green-50 focus:text-green-700">En service</SelectItem>
                    <SelectItem value="En panne" className="py-2.5 rounded-lg focus:bg-red-50 focus:text-red-700">En panne</SelectItem>
                    <SelectItem value="En maintenance" className="py-2.5 rounded-lg focus:bg-blue-50 focus:text-blue-700">En maintenance</SelectItem>
                    <SelectItem value="Réformé" className="py-2.5 rounded-lg focus:bg-slate-100 focus:text-slate-700">Réformé</SelectItem>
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
                <FormLabel className="text-slate-700 font-bold mb-1.5 ml-1">Type d'équipement</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="ex: PC Portable, Imprimante..." 
                    className="h-12 border-slate-200 hover:border-primary transition-all rounded-xl shadow-sm focus-visible:ring-primary/20" 
                    {...field} 
                  />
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
                <FormLabel className="text-slate-700 font-bold mb-1.5 ml-1">Numéro de série</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="SN-XXXXXXX" 
                    className="h-12 border-slate-200 hover:border-primary transition-all font-mono rounded-xl shadow-sm focus-visible:ring-primary/20" 
                    {...field} 
                  />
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
                <FormLabel className="text-slate-700 font-bold mb-1.5 ml-1">Service / Direction</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="ex: Service Informatique, RH..." 
                    className="h-12 border-slate-200 hover:border-primary transition-all rounded-xl shadow-sm focus-visible:ring-primary/20" 
                    {...field} 
                  />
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
                <FormLabel className="text-slate-700 font-bold mb-1.5 ml-1">Panne observée</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Décrivez la panne signalée par l'utilisateur..."
                    className="min-h-[100px] border-slate-200 hover:border-primary transition-all resize-none rounded-xl shadow-sm focus-visible:ring-primary/20"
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
                <FormLabel className="text-slate-700 font-bold mb-1.5 ml-1">Diagnostic du technicien</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Panne constatée par le maintenancier..."
                    className="min-h-[100px] border-slate-200 hover:border-primary transition-all resize-none rounded-xl shadow-sm focus-visible:ring-primary/20"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="md:col-span-2 mt-6 flex items-center gap-3 mb-2">
            <div className="h-8 w-1.5 bg-accent rounded-full shadow-sm" />
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Suivi et Résolution</h3>
          </div>

          <FormField
            control={form.control}
            name="resolvedIssue"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="text-slate-700 font-bold mb-1.5 ml-1">Problème résolu</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Détails de la résolution..."
                    className="min-h-[100px] border-slate-200 hover:border-accent transition-all resize-none rounded-xl shadow-sm focus-visible:ring-accent/20"
                    {...field}
                  />
                </FormControl>
                <FormDescription className="flex items-center gap-2 text-xs font-medium text-slate-500 mt-2">
                  <Clock className="h-3.5 w-3.5 text-accent" /> Expliquez comment le problème a été réglé.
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
                <FormLabel className="text-slate-700 font-bold mb-1.5 ml-1">Date de résolution</FormLabel>
                <Popover open={resDatePopoverOpen} onOpenChange={setResDatePopoverOpen}>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-4 text-left font-medium border-slate-200 hover:border-accent hover:bg-slate-50 transition-all h-12 rounded-xl shadow-sm",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-3 h-5 w-5 text-accent" />
                        <span className="flex-1">
                          {field.value ? (
                            format(field.value, "PPP", { locale: fr })
                          ) : (
                            <span>Choisir une date</span>
                          )}
                        </span>
                        <ChevronDown className="ml-2 h-4 w-4 opacity-30" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 border-none shadow-2xl rounded-2xl overflow-hidden" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value || undefined}
                      onSelect={(date) => {
                        field.onChange(date);
                        setResDatePopoverOpen(false);
                      }}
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
                <FormLabel className="text-slate-700 font-bold mb-1.5 ml-1">État après maintenance</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="h-12 border-slate-200 hover:border-accent transition-all rounded-xl shadow-sm focus:ring-accent/20">
                      <SelectValue placeholder="Sélectionner l'état final" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="rounded-xl border-slate-100 shadow-xl">
                    <SelectItem value="En service" className="py-2.5 rounded-lg focus:bg-green-50 focus:text-green-700">En service</SelectItem>
                    <SelectItem value="En panne" className="py-2.5 rounded-lg focus:bg-red-50 focus:text-red-700">En panne</SelectItem>
                    <SelectItem value="En maintenance" className="py-2.5 rounded-lg focus:bg-blue-50 focus:text-blue-700">En maintenance</SelectItem>
                    <SelectItem value="Réformé" className="py-2.5 rounded-lg focus:bg-slate-100 focus:text-slate-700">Réformé</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end gap-4 pt-10 pb-2">
          <Button 
            type="button" 
            variant="ghost" 
            onClick={onCancel} 
            className="px-8 rounded-xl font-bold text-slate-600 hover:bg-slate-100 h-12 transition-all"
          >
            Annuler
          </Button>
          <Button 
            type="submit" 
            className="bg-primary hover:bg-primary/90 text-white px-10 rounded-xl font-black h-12 shadow-xl shadow-primary/20 transition-all hover:translate-y-[-2px] active:translate-y-[0px]"
          >
            {initialData ? "Sauvegarder les modifications" : "Confirmer l'enregistrement"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
