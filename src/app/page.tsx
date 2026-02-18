
"use client";

import React, { useState, useEffect } from "react";
import { Plus, Download, ClipboardList, FileDown, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EquipmentForm } from "@/components/EquipmentForm";
import { EquipmentList } from "@/components/EquipmentList";
import { EquipmentEntry } from "@/lib/types";
import * as XLSX from "xlsx";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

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
    setEntries((prev) => prev.filter((e) => e.id !== id));
    toast({
      title: "Succès",
      description: "Enregistrement supprimé avec succès.",
    });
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
      "Date d'entrée": format(new Date(entry.date), "dd/MM/yyyy"),
      "Type d'équipement": entry.equipmentType,
      "Numéro de série": entry.serialNumber,
      "Panne observée": entry.observedIssue,
      "Service / Direction": entry.department,
      "Diagnostic Technicien": entry.technicianFinding,
      "État initial": entry.status,
      "Problème résolu": entry.resolvedIssue || "Non spécifié",
      "Date de résolution": entry.resolutionDate ? format(new Date(entry.resolutionDate), "dd/MM/yyyy") : "-",
      "État après maintenance": entry.postMaintenanceStatus || "Non spécifié",
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Equipements");
    XLSX.writeFile(workbook, `Maintenance_Informatique_${format(new Date(), "yyyy-MM-dd")}.xlsx`);

    toast({
      title: "Export réussi",
      description: "Le fichier Excel a été téléchargé.",
    });
  };

  const exportToPDF = async () => {
    if (entries.length === 0) {
      toast({
        title: "Erreur",
        description: "Aucune donnée à exporter.",
        variant: "destructive",
      });
      return;
    }

    try {
      const { default: jsPDF } = await import("jspdf");
      const { default: autoTable } = await import("jspdf-autotable");

      const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });

      const tableColumn = [
        "Date",
        "Équipement",
        "N° Série",
        "Service",
        "Panne Observée",
        "Diagnostic",
        "Problème Résolu",
        "Date Rés.",
        "État"
      ];

      const tableRows = entries.map((entry) => [
        format(new Date(entry.date), "dd/MM/yy"),
        entry.equipmentType,
        entry.serialNumber,
        entry.department,
        entry.observedIssue,
        entry.technicianFinding,
        entry.resolvedIssue || "-",
        entry.resolutionDate ? format(new Date(entry.resolutionDate), "dd/MM/yy") : "-",
        entry.postMaintenanceStatus || entry.status
      ]);

      doc.setFontSize(20);
      doc.setTextColor(37, 99, 235);
      doc.text("Rapport de Maintenance Informatique", 14, 15);
      
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Document généré le : ${format(new Date(), "dd/MM/yyyy HH:mm", { locale: fr })}`, 14, 22);

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 30,
        styles: { 
          fontSize: 8.5, 
          cellPadding: 3,
          overflow: 'linebreak',
          valign: 'middle'
        },
        columnStyles: {
          0: { cellWidth: 18 }, // Date
          1: { cellWidth: 25 }, // Equipement
          2: { cellWidth: 22 }, // SN
          3: { cellWidth: 22 }, // Service
          4: { cellWidth: 42 }, // Panne
          5: { cellWidth: 42 }, // Diagnostic
          6: { cellWidth: 42 }, // Resolution
          7: { cellWidth: 18 }, // Date Res
          8: { cellWidth: 25 }, // Etat
        },
        headStyles: { 
          fillColor: [37, 99, 235], 
          textColor: [255, 255, 255], 
          fontStyle: 'bold',
          halign: 'center'
        },
        alternateRowStyles: { 
          fillColor: [248, 250, 252] 
        },
        margin: { top: 30, left: 10, right: 10 },
        didDrawPage: (data) => {
          doc.setFontSize(8);
          doc.setTextColor(150);
          const pageCount = doc.getNumberOfPages();
          doc.text(`Page ${pageCount}`, data.settings.margin.left, doc.internal.pageSize.height - 10);
        }
      });

      doc.save(`Rapport_Maintenance_${format(new Date(), "yyyy-MM-dd")}.pdf`);

      toast({
        title: "Export réussi",
        description: "Le fichier PDF a été généré avec une mise en page optimisée.",
      });
    } catch (error) {
      console.error("Erreur PDF:", error);
      toast({
        title: "Erreur",
        description: "Impossible de générer le PDF.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 space-y-8 bg-slate-50 text-foreground">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-5">
            <div className="bg-primary p-4 rounded-2xl shadow-lg shadow-primary/20 transition-transform hover:scale-105">
              <ClipboardList className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 font-headline">
                Equipment Manager Pro
              </h1>
              <p className="text-slate-500 font-medium">
                Gestion et suivi de la maintenance du parc informatique
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="flex items-center gap-2 border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl h-12 px-6 font-semibold"
                >
                  <Share2 className="h-4 w-4" />
                  Exporter
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl p-2 shadow-xl border-slate-100">
                <DropdownMenuItem onClick={exportToExcel} className="cursor-pointer rounded-lg py-3 focus:bg-primary/5 focus:text-primary">
                  <Download className="mr-3 h-5 w-5 text-green-600" />
                  <div className="flex flex-col">
                    <span className="font-bold">Excel</span>
                    <span className="text-xs text-slate-500">Format tableur (.xlsx)</span>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={exportToPDF} className="cursor-pointer rounded-lg py-3 focus:bg-primary/5 focus:text-primary">
                  <FileDown className="mr-3 h-5 w-5 text-red-600" />
                  <div className="flex flex-col">
                    <span className="font-bold">PDF</span>
                    <span className="text-xs text-slate-500">Format document (.pdf)</span>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              onClick={handleAddClick}
              className="flex items-center gap-2 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 rounded-xl h-12 px-6 font-bold transition-all hover:translate-y-[-1px]"
            >
              <Plus className="h-5 w-5" />
              Ajouter un équipement
            </Button>
          </div>
        </header>

        <main className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <div className="w-2 h-6 bg-primary rounded-full" />
              Inventaire des interventions
            </h2>
            <div className="text-sm font-bold bg-white text-primary border border-primary/20 px-4 py-2 rounded-xl shadow-sm">
              {entries.length} Enregistrement{entries.length !== 1 ? "s" : ""}
            </div>
          </div>

          <EquipmentList
            entries={entries}
            onEdit={handleEditClick}
            onDelete={handleDelete}
          />
        </main>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto rounded-2xl border-none shadow-2xl p-0">
          <div className="p-6 md:p-8 space-y-6">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black text-slate-900">
                {editingEntry ? "Modifier l'enregistrement" : "Nouvel enregistrement"}
              </DialogTitle>
              <DialogDescription className="text-slate-500 text-base">
                Remplissez les détails ci-dessous. Les champs de suivi permettent de documenter la résolution de la panne.
              </DialogDescription>
            </DialogHeader>
            <EquipmentForm
              initialData={editingEntry}
              onSubmit={handleFormSubmit}
              onCancel={() => setIsDialogOpen(false)}
            />
          </div>
        </DialogContent>
      </Dialog>

      <Toaster />
    </div>
  );
}
