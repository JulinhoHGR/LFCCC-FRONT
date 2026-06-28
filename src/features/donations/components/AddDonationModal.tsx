import { useState, type FormEvent } from 'react';
import { Heart, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { Modal } from '@/shared/components/Modal/Modal';
import { Input } from '@/shared/components/Input/Input';
import { Select } from '@/shared/components/Select/Select';
import {
  DONATION_CATEGORIES,
  type DonationFormData,
  type DonationCategory,
  type DonationDirection,
} from '@/entities/donation.types';
import { useDonations } from '../hooks/useDonations';
import { useToast } from '@/shared/context/ToastContext';

interface AddDonationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDirection?: DonationDirection;
}

const CATEGORY_OPTIONS = Object.entries(DONATION_CATEGORIES).map(([value, label]) => ({
  value,
  label,
}));

function buildEmpty(direction: DonationDirection): DonationFormData {
  return {
    direction,
    donorName: '',
    recipientName: '',
    description: '',
    category: 'roupas',
    productType: '',
    monetaryValue: '',
    notes: '',
  };
}

export function AddDonationModal({
  isOpen,
  onClose,
  initialDirection = 'recebida',
}: AddDonationModalProps) {
  const { addDonation } = useDonations();
  const toast = useToast();
  const [form, setForm] = useState<DonationFormData>(() => buildEmpty(initialDirection));
  const [errors, setErrors] = useState<Partial<Record<keyof DonationFormData, string>>>({});
  const [saving, setSaving] = useState(false);

  function set<K extends keyof DonationFormData>(key: K, value: DonationFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function handleDirectionChange(dir: DonationDirection) {
    setForm(buildEmpty(dir));
    setErrors({});
  }

  function validate(): boolean {
    const next: Partial<Record<keyof DonationFormData, string>> = {};
    if (!form.description.trim()) next.description = 'Descreva o que foi doado.';
    if (form.direction === 'doada' && !form.recipientName.trim())
      next.recipientName = 'Informe o nome do paciente ou beneficiário.';
    if (form.category === 'dinheiro') {
      const val = parseFloat(form.monetaryValue);
      if (!form.monetaryValue || isNaN(val) || val <= 0)
        next.monetaryValue = 'Informe um valor maior que zero.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await addDonation({
        ...form,
        monetaryValue: form.category !== 'dinheiro' ? '0' : form.monetaryValue,
      });
      toast.success(
        form.direction === 'recebida'
          ? 'Doação recebida registrada!'
          : 'Doação a paciente registrada!',
      );
      setForm(buildEmpty(initialDirection));
      onClose();
    } catch {
      toast.error('Erro ao registrar doação. Tente novamente.');
    } finally {
      setSaving(false);
    }
  }

  function handleClose() {
    if (saving) return;
    setForm(buildEmpty(initialDirection));
    setErrors({});
    onClose();
  }

  const isGiven = form.direction === 'doada';
  const accentClass = isGiven
    ? 'bg-rose-600 hover:bg-rose-700 focus-visible:ring-rose-500'
    : 'bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-500';

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isGiven ? 'Registrar Doação a Paciente' : 'Registrar Doação Recebida'}
      size="md"
      footer={
        <>
          <button
            type="button"
            onClick={handleClose}
            disabled={saving}
            className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="donation-form"
            disabled={saving}
            className={`inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 ${accentClass}`}
          >
            {isGiven ? (
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Heart className="h-4 w-4" aria-hidden="true" />
            )}
            {saving ? 'Salvando...' : isGiven ? 'Salvar Doação' : 'Salvar Recebimento'}
          </button>
        </>
      }
    >
      <form id="donation-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Direction toggle */}
        <div
          role="group"
          aria-label="Tipo de registro"
          className="grid grid-cols-2 gap-2 p-1 bg-gray-100 dark:bg-gray-700 rounded-xl"
        >
          <button
            type="button"
            onClick={() => handleDirectionChange('recebida')}
            className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              !isGiven
                ? 'bg-white dark:bg-gray-800 text-emerald-700 dark:text-emerald-400 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
            Recebida
          </button>
          <button
            type="button"
            onClick={() => handleDirectionChange('doada')}
            className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isGiven
                ? 'bg-white dark:bg-gray-800 text-rose-700 dark:text-rose-400 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            Doada a Paciente
          </button>
        </div>

        {/* Donor / Recipient name */}
        {isGiven ? (
          <Input
            label="Paciente / Beneficiário"
            placeholder="Ex: Maria — Ala B"
            value={form.recipientName}
            onChange={(e) => set('recipientName', e.target.value)}
            error={errors.recipientName}
            required
            maxLength={80}
          />
        ) : (
          <Input
            label="Nome do doador"
            placeholder="Ex: Maria Silva (deixe em branco para Anônimo)"
            value={form.donorName}
            onChange={(e) => set('donorName', e.target.value)}
            maxLength={80}
          />
        )}

        {/* Category */}
        <Select
          label="Tipo de doação"
          required
          value={form.category}
          onChange={(e) => set('category', e.target.value as DonationCategory)}
          options={CATEGORY_OPTIONS}
        />

        {/* Product type — shown for non-money categories */}
        {form.category !== 'dinheiro' && (
          <Input
            label="Tipo de item"
            placeholder="Ex: 3 camisetas P, 2 calças jeans M"
            value={form.productType}
            onChange={(e) => set('productType', e.target.value)}
            maxLength={120}
            hint="Especifique os itens para facilitar o controle."
          />
        )}

        {/* Monetary value — only shown for "dinheiro" */}
        {form.category === 'dinheiro' && (
          <Input
            label="Valor em reais (R$)"
            required
            type="number"
            min="0.01"
            step="0.01"
            placeholder="0,00"
            value={form.monetaryValue}
            onChange={(e) => set('monetaryValue', e.target.value)}
            error={errors.monetaryValue}
            hint="Informe o valor em reais."
          />
        )}

        {/* Description */}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Descrição geral{' '}
            <span className="text-red-500 ml-1" aria-hidden="true">
              *
            </span>
          </label>
          <textarea
            required
            rows={3}
            maxLength={300}
            placeholder={
              isGiven
                ? 'Ex: Kit roupas para paciente internada'
                : 'Ex: 15 camisetas infantis em bom estado'
            }
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            className={`rounded-lg border px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 bg-white dark:bg-gray-700 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors ${
              errors.description
                ? 'border-red-400 bg-red-50 dark:border-red-500 dark:bg-red-900/20'
                : 'border-gray-300 hover:border-gray-400 dark:border-gray-600'
            }`}
          />
          {errors.description && (
            <p role="alert" className="text-xs text-red-600">
              {errors.description}
            </p>
          )}
        </div>

        {/* Notes */}
        <Input
          label="Observações (opcional)"
          placeholder="Ex: Entregue em sacos, necessita lavagem"
          value={form.notes}
          onChange={(e) => set('notes', e.target.value)}
          maxLength={200}
        />
      </form>
    </Modal>
  );
}
