
"use client";

import React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Edit2, Trash2, HardDrive, CheckCircle2 } from "lucide-react";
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

interface EquipmentListProps {
  entries: EquipmentEntry[];
  onEdit: (entry: EquipmentEntry) => void;
  onDelete: (id: string) => void;
}

export function EquipmentList({ entries, onEdit, onDelete }: EquipmentListProps) {
  const getStatusBadge = (status: EquipmentStatus | PostMaintenanceStatus) => {
    switch (status) {
      case "En service":
      case "Réutilisable":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-none">{status}</Badge>;
      case "En panne":
      case "Hors service":
        return <Badge variant="destructive">{status}</Badge>;
      case "En maintenance":
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-none">En maintenance</Badge>;
      case "En attente de matériels":
        return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 border-none">En attente</Badge>;
      case "Réformé":
        return <Badge variant="secondary">Réformé</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground bg-white rounded-xl border border-dashed border-border">
        <HardDrive className="h-12 w-12 mb-4 opacity-20" />
        <p className="text-lg font-medium">Aucun équipement enregistré</p>
        <p className="text-sm">Cliquez sur le bouton "Ajouter" pour commencer.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead>Date Entrée</TableHead>
            <TableHead>Équipement</TableHead>
            <TableHead>Service</TableHead>
            <TableHead>État Actuel</TableHead>
            <TableHead>Résolu</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => (
            <TableRow key={entry.id} className="hover:bg-muted/30 transition-colors">
              <TableCell className="font-medium">
                {format(new Date(entry.date), "dd/MM/yyyy")}
              </TableCell>
              <TableCell>
                <div>
                  <div className="font-medium">{entry.equipmentType}</div>
                  <div className="text-xs text-muted-foreground font-mono">{entry.serialNumber}</div>
                </div>
              </TableCell>
              <TableCell>{entry.department}</TableCell>
              <TableCell>{getStatusBadge(entry.postMaintenanceStatus || entry.status)}</TableCell>
              <TableCell>
                {entry.resolutionDate ? (
                  <div className="flex items-center gap-1 text-green-600" title={`Résolu le ${format(new Date(entry.resolutionDate), "dd/MM/yyyy", { locale: fr })}`}>
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="text-xs">{format(new Date(entry.resolutionDate), "dd/MM")}</span>
                  </div>
                ) : (
                  <span className="text-xs text-muted-foreground">-</span>
                )}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onEdit(entry)}
                    className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-2xl">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Supprimer l'enregistrement ?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Êtes-vous sûr de vouloir supprimer cet équipement ({entry.equipmentType} - {entry.serialNumber}) ? Cette action est irréversible.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-xl">Annuler</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={() => onDelete(entry.id)}
                          className="bg-destructive text-white hover:bg-destructive/90 rounded-xl"
                        >
                          Supprimer
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
