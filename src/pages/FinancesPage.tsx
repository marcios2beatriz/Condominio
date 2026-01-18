"use client";

import React, { useState, useMemo } from "react";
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
import TransactionForm, { TransactionFormValues } from "@/components/TransactionForm";
import { Pencil, Trash2 } from "lucide-react";
import { showSuccess, showError } from "@/utils/toast";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Transaction extends TransactionFormValues {
  id: string;
}

const FinancesPage = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>(undefined);

  const handleAddTransaction = () => {
    setEditingTransaction(undefined);
    setIsFormOpen(true);
  };

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setIsFormOpen(true);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prevTransactions) => prevTransactions.filter((t) => t.id !== id));
    showSuccess("Transação excluída com sucesso!");
  };

  const handleSaveTransaction = (data: TransactionFormValues) => {
    if (editingTransaction) {
      setTransactions((prevTransactions) =>
        prevTransactions.map((t) => (t.id === editingTransaction.id ? { ...t, ...data } : t))
      );
      showSuccess("Transação atualizada com sucesso!");
    } else {
      const newTransaction: Transaction = { id: String(Date.now()), ...data };
      setTransactions((prevTransactions) => [...prevTransactions, newTransaction]);
      showSuccess("Transação adicionada com sucesso!");
    }
    setIsFormOpen(false);
    setEditingTransaction(undefined);
  };

  const balance = useMemo(() => {
    return transactions.reduce((acc, transaction) => {
      return acc + (transaction.type === "income" ? transaction.amount : -transaction.amount);
    }, 0);
  }, [transactions]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Controle de Finanças</h1>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAddTransaction}>Adicionar Transação</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{editingTransaction ? "Editar Transação" : "Adicionar Nova Transação"}</DialogTitle>
            </DialogHeader>
            <TransactionForm
              initialData={editingTransaction}
              onSave={handleSaveTransaction}
              onCancel={() => setIsFormOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center justify-between p-4 border rounded-md bg-card text-card-foreground">
        <h2 className="text-xl font-semibold">Saldo Atual:</h2>
        <span className={`text-2xl font-bold ${balance >= 0 ? "text-green-600" : "text-red-600"}`}>
          {balance.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
        </span>
      </div>

      {transactions.length === 0 ? (
        <p className="text-muted-foreground">Nenhuma transação registrada ainda. Adicione uma para começar!</p>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Descrição</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Data</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell className="font-medium">{transaction.description}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      transaction.type === "income" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                    }`}>
                      {transaction.type === "income" ? "Entrada" : "Saída"}
                    </span>
                  </TableCell>
                  <TableCell className={transaction.type === "income" ? "text-green-600" : "text-red-600"}>
                    {transaction.amount.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                  </TableCell>
                  <TableCell>{format(new Date(transaction.date), "dd/MM/yyyy", { locale: ptBR })}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditTransaction(transaction)}
                      className="mr-2"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteTransaction(transaction.id)}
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

export default FinancesPage;