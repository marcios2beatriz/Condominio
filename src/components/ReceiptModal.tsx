"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Printer, Share2 } from "lucide-react"; // Added Share2 icon
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  paymentDetails: {
    residentName: string;
    unit: string;
    amount: number;
    monthYear: string;
    paymentDate: Date;
  } | null;
}

const ReceiptModal = ({ isOpen, onClose, paymentDetails }: ReceiptModalProps) => {
  if (!paymentDetails) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleShareEmail = () => {
    const subject = encodeURIComponent(`Recibo de Mensalidade - CondoManager - ${paymentDetails.monthYear}`);
    const body = encodeURIComponent(
      `Prezado(a) ${paymentDetails.residentName},\n\n` +
      `Segue o recibo de pagamento da mensalidade do condomínio.\n\n` +
      `Referência: ${paymentDetails.monthYear}\n` +
      `Unidade: ${paymentDetails.unit}\n` +
      `Valor Recebido: ${paymentDetails.amount.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}\n` +
      `Data do Pagamento: ${format(paymentDetails.paymentDate, "dd/MM/yyyy", { locale: ptBR })}\n\n` +
      `Atenciosamente,\nCondoManager`
    );
    window.open(`mailto:?subject=${subject}&body=${body}`);
  };

  const handleShareWhatsApp = () => {
    const message = encodeURIComponent(
      `Olá ${paymentDetails.residentName}! Segue o recibo da sua mensalidade do condomínio para ${paymentDetails.monthYear}. ` +
      `Valor: ${paymentDetails.amount.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}, ` +
      `Pago em: ${format(paymentDetails.paymentDate, "dd/MM/yyyy", { locale: ptBR })}. Obrigado!`
    );
    // Using wa.me for broader compatibility (web and app)
    window.open(`https://wa.me/?text=${message}`, '_blank');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] print:w-auto print:max-w-none print:mx-0 print:shadow-none print:border-none">
        <DialogHeader className="print:hidden">
          <DialogTitle>Recibo de Pagamento</DialogTitle>
          <DialogDescription>
            Detalhes do pagamento da mensalidade.
          </DialogDescription>
        </DialogHeader>
        <div className="p-6 space-y-4 text-sm" id="receipt-content">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold">CondoManager</h2>
            <p className="text-muted-foreground">Recibo de Mensalidade</p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <p className="font-semibold">Data de Emissão:</p>
            <p>{format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</p>

            <p className="font-semibold">Referência:</p>
            <p>{paymentDetails.monthYear}</p>

            <p className="font-semibold">Morador:</p>
            <p>{paymentDetails.residentName}</p>

            <p className="font-semibold">Unidade:</p>
            <p>{paymentDetails.unit}</p>

            <p className="font-semibold">Valor Recebido:</p>
            <p className="font-bold text-lg">
              {paymentDetails.amount.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
            </p>

            <p className="font-semibold">Data do Pagamento:</p>
            <p>{format(paymentDetails.paymentDate, "dd/MM/yyyy", { locale: ptBR })}</p>
          </div>

          <div className="pt-6 text-center text-muted-foreground text-xs">
            <p>Este recibo serve como comprovante de pagamento.</p>
            <p>Obrigado por manter seu condomínio em dia!</p>
          </div>
        </div>
        <div className="flex justify-end gap-2 print:hidden">
          <Button variant="outline" onClick={onClose}>Fechar</Button>
          <Button onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" /> Imprimir
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Share2 className="h-4 w-4 mr-2" /> Compartilhar
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleShareEmail}>
                Enviar por E-mail
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleShareWhatsApp}>
                Enviar por WhatsApp
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReceiptModal;