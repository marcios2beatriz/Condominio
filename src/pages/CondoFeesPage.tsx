"use client";

import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { showSuccess, showError } from "@/utils/toast";
import { format, getMonth, getYear, setMonth, setYear, isBefore, isSameMonth } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CheckCircle, XCircle, ReceiptText, Clock } from "lucide-react"; // Added Clock icon
import ReceiptModal from "@/components/ReceiptModal";
import { Resident } from "./ResidentsPage"; // Assuming ResidentsPage exports Resident interface

// Placeholder for residents data. In a real app, this would come from a shared state or API.
// For now, let's use a simple array.
const MOCK_RESIDENTS: Resident[] = [
  { id: "1", name: "João Silva", unit: "Apt 101", email: "joao@example.com", phone: "11987654321", monthlyFee: 350.00 },
  { id: "2", name: "Maria Souza", unit: "Apt 102", email: "maria@example.com", phone: "11912345678", monthlyFee: 400.00 },
  { id: "3", name: "Carlos Pereira", unit: "Apt 201", email: "carlos@example.com", phone: "11998765432", monthlyFee: 380.00 },
];

interface PaymentRecord {
  residentId: string;
  monthYear: string; // Format: YYYY-MM
  paidDate: Date;
  amount: number;
}

const CondoFeesPage = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [receiptDetails, setReceiptDetails] = useState<any>(null);

  // For demonstration, we'll use mock residents. In a real app, you'd fetch them.
  const residents = MOCK_RESIDENTS;

  const currentMonthYear = format(currentDate, "yyyy-MM");
  const today = new Date();

  const handleMonthChange = (value: string) => {
    const [year, month] = value.split('-').map(Number);
    setCurrentDate(setMonth(setYear(currentDate, year), month - 1));
  };

  const isPaid = (residentId: string) => {
    return payments.some(p => p.residentId === residentId && p.monthYear === currentMonthYear);
  };

  const getPaymentRecord = (residentId: string) => {
    return payments.find(p => p.residentId === residentId && p.monthYear === currentMonthYear);
  };

  const handleMarkAsPaid = (resident: Resident) => {
    if (!resident.monthlyFee || resident.monthlyFee <= 0) {
      showError(`Não é possível registrar pagamento para ${resident.name} sem uma mensalidade definida.`);
      return;
    }

    const newPayment: PaymentRecord = {
      residentId: resident.id,
      monthYear: currentMonthYear,
      paidDate: new Date(),
      amount: resident.monthlyFee,
    };
    setPayments(prev => [...prev, newPayment]);
    showSuccess(`Mensalidade de ${resident.name} para ${format(currentDate, "MM/yyyy")} registrada como paga!`);

    // Simulate adding an income transaction to FinancesPage
    // In a real app, this would involve a global state update or API call
    console.log(`Simulando adição de transação de entrada: ${resident.monthlyFee} de ${resident.name} para ${format(currentDate, "MM/yyyy")}`);
    // You could dispatch an event or use a context to update FinancesPage if they were tightly coupled.
    // For this example, we'll just log it.

    setReceiptDetails({
      residentName: resident.name,
      unit: resident.unit,
      amount: resident.monthlyFee,
      monthYear: format(currentDate, "MMMM 'de' yyyy", { locale: ptBR }),
      paymentDate: newPayment.paidDate,
    });
    setIsReceiptModalOpen(true);
  };

  const generateMonthOptions = useMemo(() => {
    const options = [];
    const today = new Date();
    for (let i = 0; i < 12; i++) { // Generate options for the last 12 months
      const month = setMonth(today, getMonth(today) - i);
      options.push({
        value: format(month, "yyyy-MM"),
        label: format(month, "MMMM 'de' yyyy", { locale: ptBR }),
      });
    }
    // Add next 3 months for future planning
    for (let i = 1; i <= 3; i++) {
      const month = setMonth(today, getMonth(today) + i);
      options.unshift({ // Add to the beginning to show future months first
        value: format(month, "yyyy-MM"),
        label: format(month, "MMMM 'de' yyyy", { locale: ptBR }),
      });
    }
    // Sort options by date, most recent first
    options.sort((a, b) => new Date(b.value).getTime() - new Date(a.value).getTime());
    return options;
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Controle de Mensalidades</h1>
        <Select onValueChange={handleMonthChange} defaultValue={currentMonthYear}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Selecione o mês" />
          </SelectTrigger>
          <SelectContent>
            {generateMonthOptions.map(option => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {residents.length === 0 ? (
        <p className="text-muted-foreground">Nenhum morador cadastrado ainda. Adicione um na aba "Moradores" para gerenciar mensalidades.</p>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Morador</TableHead>
                <TableHead>Unidade</TableHead>
                <TableHead>Mensalidade</TableHead>
                <TableHead className="text-center">Status ({format(currentDate, "MM/yyyy")})</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {residents.map((resident) => {
                const paid = isPaid(resident.id);
                const isPastMonth = isBefore(currentDate, today) && !isSameMonth(currentDate, today);
                const isCurrentOrFutureMonth = isSameMonth(currentDate, today) || isBefore(today, currentDate);

                let statusComponent;
                if (paid) {
                  statusComponent = (
                    <span className="inline-flex items-center text-green-600">
                      <CheckCircle className="h-4 w-4 mr-1" /> Pago
                    </span>
                  );
                } else if (isPastMonth) {
                  statusComponent = (
                    <span className="inline-flex items-center text-red-600">
                      <Clock className="h-4 w-4 mr-1" /> Em Atraso
                    </span>
                  );
                } else { // Current or future month, not paid
                  statusComponent = (
                    <span className="inline-flex items-center text-yellow-600">
                      <XCircle className="h-4 w-4 mr-1" /> Pendente
                    </span>
                  );
                }

                return (
                  <TableRow key={resident.id}>
                    <TableCell className="font-medium">{resident.name}</TableCell>
                    <TableCell>{resident.unit}</TableCell>
                    <TableCell>
                      {resident.monthlyFee?.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) || "R$0,00"}
                    </TableCell>
                    <TableCell className="text-center">
                      {statusComponent}
                    </TableCell>
                    <TableCell className="text-right">
                      {!paid ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleMarkAsPaid(resident)}
                          disabled={!resident.monthlyFee || resident.monthlyFee <= 0}
                        >
                          Marcar como Pago
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const payment = getPaymentRecord(resident.id);
                            if (payment) {
                              setReceiptDetails({
                                residentName: resident.name,
                                unit: resident.unit,
                                amount: payment.amount,
                                monthYear: format(currentDate, "MMMM 'de' yyyy", { locale: ptBR }),
                                paymentDate: payment.paidDate,
                              });
                              setIsReceiptModalOpen(true);
                            }
                          }}
                        >
                          <ReceiptText className="h-4 w-4 mr-2" /> Ver Recibo
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <ReceiptModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        paymentDetails={receiptDetails}
      />
    </div>
  );
};

export default CondoFeesPage;