
"use client";

import React, { useState } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { 
  Edit2, 
  Trash2, 
  HardDrive, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp, 
  AlertCircle, 
  Wrench, 
  CheckCircle,
  Eye,
  LayoutList
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { EquipmentEntry, EquipmentStatus, PostMaintenanceStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

interface EquipmentListProps {
  entries: EquipmentEntry[];
  onEdit: (entry: EquipmentEntry) => void;
  onDelete: (id: string) => void;
}

export function EquipmentList({ entries, onEdit, onDelete }: EquipmentListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const getStatusBadge = (status: EquipmentStatus | PostMaintenanceStatus) => {
    switch (status) {
      case "En service":
      case "Réutilisable":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-none shadow-sm px-3 py-1 rounded-lg">En service</Badge>;
      case "En panne":
      case "Hors service":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100 border-none shadow-sm px-3 py-1 rounded-lg">Hors service</Badge>;
      case "En maintenance":
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-none shadow-sm px-3 py-1 rounded-lg">En maintenance</Badge>;
      case "En attente de matériels":
        return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 border-none shadow-sm px-3 py-1 rounded-lg">En attente</Badge>;
      default:
        return <Badge className="px-3 py-1 rounded-lg">{status}</Badge>;
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-muted-foreground bg-white rounded-2xl border border-dashed border-slate-200 shadow-inner">
        <div className="bg-slate-50 p-6 rounded-full mb-4">
          <HardDrive className="h-12 w-12 opacity-20" />
        </div>
        <p className="text-xl font-bold text-slate-400">Aucun équipement enregistré</p>
        <p className="text-sm font-medium mt-1">Commencez par ajouter une nouvelle intervention.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
      <Table>
        <TableHeader className="bg-slate-50/80">
          <TableRow className="hover:bg-transparent border-slate-100">
            <TableHead className="w-[50px]"></TableHead>
            <TableHead className="font-bold text-slate-600 uppercase text-xs tracking-wider">Date Entrée</TableHead>
            <TableHead className="font-bold text-slate-600 uppercase text-xs tracking-wider">Équipement</TableHead>
            <TableHead className="font-bold text-slate-600 uppercase text-xs tracking-wider">Service</TableHead>
            <TableHead className="font-bold text-slate-600 uppercase text-xs tracking-wider">État Actuel</TableHead>
            <TableHead className="font-bold text-slate-600 uppercase text-xs tracking-wider">Résolu</TableHead>
            <TableHead className="text-right font-bold text-slate-600 uppercase text-xs tracking-wider">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => (
            <React.Fragment key={entry.id}>
              <TableRow 
                className={cn(
                  "group transition-all border-slate-100 cursor-pointer",
                  expandedId === entry.id ? "bg-primary/5" : "hover:bg-slate-50/50"
                )}
                onClick={() => toggleExpand(entry.id)}
              >
                <TableCell>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                    {expandedId === entry.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </Button>
                </TableCell>
                <TableCell className="font-bold text-slate-700">
                  {format(new Date(entry.date), "dd/MM/yyyy")}
                </TableCell>
                <TableCell>
                  <div>
                    <div className="font-black text-slate-900">{entry.equipmentType}</div>
                    <div className="text-[10px] font-mono text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded inline-block mt-0.5">{entry.serialNumber}</div>
                  </div>
                </TableCell>
                <TableCell className="font-medium text-slate-600">{entry.department}</TableCell>
                <TableCell>{getStatusBadge(entry.postMaintenanceStatus || entry.status)}</TableCell>
                <TableCell>
                  {entry.resolutionDate ? (
                    <div className="flex items-center gap-1.5 text-green-600 font-bold text-xs" title={`Résolu le ${format(new Date(entry.resolutionDate), "dd/MM/yyyy", { locale: fr })}`}>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{format(new Date(entry.resolutionDate), "dd/MM")}</span>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-300 font-medium italic">En attente</span>
                  )}
                </TableCell>
                <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleExpand(entry.id)}
                      className={cn(
                        "h-9 w-9 rounded-xl transition-all",
                        expandedId === entry.id ? "bg-primary text-white hover:bg-primary/90" : "text-slate-400 hover:text-primary hover:bg-primary/10"
                      )}
                      title="Voir les détails"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(entry)}
                      className="h-9 w-9 text-primary hover:text-primary hover:bg-primary/10 rounded-xl"
                      title="Modifier"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 text-destructive hover:bg-destructive/10 rounded-xl"
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="rounded-3xl border-none shadow-2xl">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-xl font-black">Supprimer l'enregistrement ?</AlertDialogTitle>
                          <AlertDialogDescription className="text-slate-500 font-medium">
                            Êtes-vous sûr de vouloir supprimer cet équipement ({entry.equipmentType} - {entry.serialNumber}) ? Cette action est irréversible.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="gap-2">
                          <AlertDialogCancel className="rounded-xl font-bold border-slate-200">Annuler</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => onDelete(entry.id)}
                            className="bg-destructive text-white hover:bg-destructive/90 rounded-xl font-bold"
                          >
                            Supprimer
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </TableCell>
              </TableRow>
              
              {/* Détails extensibles */}
              {expandedId === entry.id && (
                <TableRow className="bg-slate-50/50 hover:bg-slate-50/50 border-none">
                  <TableCell colSpan={7} className="p-0">
                    <div className="px-14 py-8 space-y-8 animate-in slide-in-from-top-4 duration-300">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-primary/10 rounded-2xl">
                            <LayoutList className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <h4 className="text-lg font-black text-slate-900">Détails de l'intervention</h4>
                            <p className="text-xs text-slate-500 font-medium">Toutes les informations enregistrées pour cet équipement</p>
                          </div>
                        </div>
                        <div className="flex gap-4">
                          <div className="text-right">
                            <p className="text-[10px] uppercase font-black text-slate-400 tracking-wider">État Initial</p>
                            <p className="text-sm font-bold text-slate-700">{entry.status}</p>
                          </div>
                          <Separator orientation="vertical" className="h-8" />
                          <div className="text-right">
                            <p className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Technicien</p>
                            <p className="text-sm font-bold text-slate-700">Maintenance S.I.</p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-primary">
                            <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                            <h4 className="text-[11px] font-black uppercase tracking-widest">Panne Signalée par l'Usager</h4>
                          </div>
                          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 min-h-[120px] relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-2 opacity-5 group-hover:opacity-10 transition-opacity">
                              <AlertCircle className="h-12 w-12" />
                            </div>
                            <p className="text-sm text-slate-700 leading-relaxed font-medium relative z-10">
                              {entry.observedIssue}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-blue-600">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                            <h4 className="text-[11px] font-black uppercase tracking-widest">Diagnostic & Travaux Faits</h4>
                          </div>
                          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 min-h-[120px] relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-2 opacity-5 group-hover:opacity-10 transition-opacity">
                              <Wrench className="h-12 w-12" />
                            </div>
                            <p className="text-sm text-slate-700 leading-relaxed font-medium relative z-10">
                              {entry.technicianFinding}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-accent">
                            <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                            <h4 className="text-[11px] font-black uppercase tracking-widest">Suivi & Résolution Finale</h4>
                          </div>
                          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 min-h-[120px] relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-2 opacity-5 group-hover:opacity-10 transition-opacity">
                              <CheckCircle className="h-12 w-12" />
                            </div>
                            {entry.resolvedIssue ? (
                              <div className="space-y-4 relative z-10">
                                <p className="text-sm text-slate-700 leading-relaxed font-medium">
                                  {entry.resolvedIssue}
                                </p>
                                <div className="pt-3 flex items-center justify-between border-t border-slate-100">
                                  <div>
                                    <p className="text-[9px] font-black uppercase text-slate-400">Date Résol.</p>
                                    <p className="text-xs font-bold text-slate-700">
                                      {entry.resolutionDate ? format(new Date(entry.resolutionDate), "dd MMMM yyyy", { locale: fr }) : "-"}
                                    </p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-[9px] font-black uppercase text-slate-400">État Final</p>
                                    <p className="text-xs font-bold text-slate-700">{entry.postMaintenanceStatus || "N/A"}</p>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center justify-center h-full space-y-2 opacity-40">
                                <CheckCircle2 className="h-8 w-8 text-slate-300" />
                                <p className="text-xs text-slate-400 italic font-bold">
                                  En attente de résolution
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </React.Fragment>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
