"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import ResidentForm, { ResidentFormValues } from "@/components/ResidentForm";
import { Pencil, Trash2 } from "lucide-react";
import { showSuccess, showError } from "@/utils/toast";

export interface Resident extends ResidentFormValues {
  id: string;
}

const ResidentsPage = () => {
  const [residents, setResidents] = useState<Resident[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingResident, setEditingResident] = useState<Resident | undefined>(undefined);

  const handleAddResident = () => {
    setEditingResident(undefined);
    setIsFormOpen(true);
  };

  const handleEditResident = (resident: Resident) => {
    setEditingResident(resident);
    setIsFormOpen(true);
  };

  const handleDeleteResident = (id: string) => {
    setResidents((prevResidents) => prevResidents.filter((r) => r.id !== id));
    showSuccess("Morador excluído com sucesso!");
  };

  const handleSaveResident = (data: ResidentFormValues) => {
    if (editingResident) {
      setResidents((prevResidents) =>
        prevResidents.map((r) => (r.id === editingResident.id ? { ...r, ...data } : r))
      );
      showSuccess("Morador atualizado com sucesso!");
    } else {
      const newResident: Resident = { id: String(Date.now()), ...data };
      setResidents((prevResidents) => [...prevResidents, newResident]);
      showSuccess("Morador adicionado com sucesso!");
    }
    setIsFormOpen(false);
    setEditingResident(undefined);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Gerenciamento de Moradores</h1>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAddResident}>Adicionar Morador</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{editingResident ? "Editar Morador" : "Adicionar Novo Morador"}</DialogTitle>
            </DialogHeader>
            <ResidentForm
              initialData={editingResident}
              onSave={handleSaveResident}
              onCancel={() => setIsFormOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {residents.length === 0 ? (
        <p className="text-muted-foreground">Nenhum morador cadastrado ainda. Adicione um para começar!</p>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Unidade</TableHead>
                <TableHead>E-mail</TableHead>
                <TableHead>Telefone</TableHead>
                <TableHead>Mensalidade</TableHead> {/* New column */}
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {residents.map((resident) => (
                <TableRow key={resident.id}>
                  <TableCell className="font-medium">{resident.name}</TableCell>
                  <TableCell>{resident.unit}</TableCell>
                  <TableCell>{resident.email || "-"}</TableCell>
                  <TableCell>{resident.phone || "-"}</TableCell>
                  <TableCell>
                    {resident.monthlyFee?.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) || "R$0,00"}
                  </TableCell> {/* Display monthly fee */}
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditResident(resident)}
                      className="mr-2"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteResident(resident.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default ResidentsPage;