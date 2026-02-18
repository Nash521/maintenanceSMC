
"use client";

import React, { useState, useEffect } from "react";
import { Plus, Download, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { EquipmentForm } from "@/components/EquipmentForm";
import { EquipmentList } from "@/components/EquipmentList";
import { EquipmentEntry } from "@/lib/types";
import * as XLSX from "xlsx";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/hooks/use-toast";

export default function EquipmentManagerPage() {
  const [entries, setEntries] = useState<EquipmentEntry[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<EquipmentEntry | undefined>(undefined);
  const { toast } = useToast();

  useEffect(() => {
    const saved = localStorage.getItem("equipment_entries");
    if (saved) {
      try {
        setEntries(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse entries", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("equipment_entries", JSON.stringify(entries));
  }, [entries]);

  const handleAddClick = () => {
    setEditingEntry(undefined);
    setIsDialogOpen(true);
  };

  const handleEditClick = (entry: EquipmentEntry) => {
    setEditingEntry(entry);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cet enregistrement ?")) {
      setEntries((prev) => prev.filter((e) => e.id !== id));
      toast({
        title: "Succès",
        description: "Enregistrement supprimé avec succès.",
      });
    }
  };

  const handleFormSubmit = (data: Omit<EquipmentEntry, "id">) => {
    if (editingEntry) {
      setEntries((prev) =>
        prev.map((e) => (e.id === editingEntry.id ? { ...data, id: e.id } : e))
      );
      toast({
        title: "Succès",
        description: "Enregistrement mis à jour avec succès.",
      });
    } else {
      const newEntry: EquipmentEntry = {
        ...data,
        id: crypto.randomUUID(),
      };
      setEntries((prev) => [newEntry, ...prev]);
      toast({
        title: "Succès",
        description: "Nouvel équipement ajouté avec succès.",
      });
    }
    setIsDialogOpen(false);
  };

  const exportToExcel = () => {
    if (entries.length === 0) {
      toast({
        title: "Erreur",
        description: "Aucune donnée à exporter.",
        variant: "destructive",
      });
      return;
    }

    const dataToExport = entries.map((entry) => ({
      "Date d'entrée": new Date(entry.date).toLocaleDateString(),
      "Type d'équipement": entry.equipmentType,
      "Numéro de série": entry.serialNumber,
      "Panne observée": entry.observedIssue,
      "Service / Direction": entry.department,
      "Diagnostic Technicien": entry.technicianFinding,
      "État initial": entry.status,
      "Problème résolu": entry.resolvedIssue || "Non spécifié",
      "Date de résolution": entry.resolutionDate ? new Date(entry.resolutionDate).toLocaleDateString() : "-",
      "État après maintenance": entry.postMaintenanceStatus || "Non spécifié",
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Equipements");
    XLSX.writeFile(workbook, `Maintenance_Informatique_${new Date().toISOString().split('T')[0]}.xlsx`);

    toast({
      title: "Export réussi",
      description: "Le fichier Excel a été téléchargé.",
    });
  };

  return (
    <div className="min-h-screen p-4 md:p-8 space-y-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-primary p-3 rounded-xl shadow-lg shadow-primary/20">
              <ClipboardList className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
                Equipment Manager Pro
              </h1>
              <p className="text-muted-foreground">
                Gestion et suivi de la maintenance du parc informatique
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={exportToExcel}
              variant="outline"
              className="flex items-center gap-2 border-primary/20 text-primary hover:bg-primary/5"
            >
              <Download className="h-4 w-4" />
              Exporter Excel
            </Button>
            <Button
              onClick={handleAddClick}
              className="flex items-center gap-2 bg-primary hover:bg-primary/90 shadow-md shadow-primary/10"
            >
              <Plus className="h-4 w-4" />
              Ajouter un équipement
            </Button>
          </div>
        </header>

        <main className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xl font-semibold text-foreground">Inventaire des interventions</h2>
            <span className="text-sm font-medium bg-white px-3 py-1 rounded-full border border-border shadow-sm">
              {entries.length} Enregistrement{entries.length !== 1 ? "s" : ""}
            </span>
          </div>

          <EquipmentList
            entries={entries}
            onEdit={handleEditClick}
            onDelete={handleDelete}
          />
        </main>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              {editingEntry ? "Modifier l'enregistrement" : "Nouvel enregistrement"}
            </DialogTitle>
            <DialogDescription>
              Remplissez les détails ci-dessous. Les champs de suivi permettent de documenter la résolution de la panne.
            </DialogDescription>
          </DialogHeader>
          <EquipmentForm
            initialData={editingEntry}
            onSubmit={handleFormSubmit}
            onCancel={() => setIsDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <Toaster />
    </div>
  );
}
