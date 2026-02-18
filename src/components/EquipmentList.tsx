
"use client";

import React, { useState } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Edit2, Trash2, HardDrive, CheckCircle2, ChevronDown, ChevronUp, AlertCircle, Wrench, CheckCircle } from "lucide-react";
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
import { EquipmentEntry, EquipmentStatus, PostMaintenanceStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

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
                      onClick={() => onEdit(entry)}
                      className="h-9 w-9 text-primary hover:text-primary hover:bg-primary/10 rounded-xl"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 text-destructive hover:bg-destructive/10 rounded-xl"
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
                <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                  <TableCell colSpan={7} className="p-0">
                    <div className="px-14 py-6 grid grid-cols-1 md:grid-cols-3 gap-8 animate-in slide-in-from-top-2 duration-200">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-primary">
                          <AlertCircle className="h-4 w-4" />
                          <h4 className="text-xs font-black uppercase tracking-widest">Panne Signalée</h4>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed font-medium bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                          {entry.observedIssue}
                        </p>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-blue-600">
                          <Wrench className="h-4 w-4" />
                          <h4 className="text-xs font-black uppercase tracking-widest">Diagnostic Technicien</h4>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed font-medium bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                          {entry.technicianFinding}
                        </p>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-accent">
                          <CheckCircle className="h-4 w-4" />
                          <h4 className="text-xs font-black uppercase tracking-widest">Suivi & Résolution</h4>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 min-h-[80px]">
                          {entry.resolvedIssue ? (
                            <div className="space-y-2">
                              <p className="text-sm text-slate-700 leading-relaxed font-medium">
                                {entry.resolvedIssue}
                              </p>
                              {entry.postMaintenanceStatus && (
                                <div className="pt-2 flex items-center gap-2 border-t border-slate-50 mt-2">
                                  <span className="text-[10px] font-black uppercase text-slate-400">État Final :</span>
                                  <span className="text-xs font-bold text-slate-700">{entry.postMaintenanceStatus}</span>
                                </div>
                              )}
                            </div>
                          ) : (
                            <p className="text-sm text-slate-400 italic font-medium">
                              Aucune information de résolution saisie pour le moment.
                            </p>
                          )}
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
