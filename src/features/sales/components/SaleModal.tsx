import { useState, useMemo, useEffect, type FormEvent } from 'react';
import { Modal } from '@/shared/components/Modal/Modal';
import { Button } from '@/shared/components/Button/Button';
import { Input } from '@/shared/components/Input/Input';
import { Select } from '@/shared/components/Select/Select';
import { formatCurrency } from '@/shared/utils/formatters';
import { PAYMENT_METHODS, type PaymentMethod } from '@/entities/sale.types';
import { useProductsContext } from '@/features/products/context/ProductsContext';
import { useSalesContext } from '../context/SalesContext';
import { useDonations } from '@/features/donations/hooks/useDonations';
import { useToast } from '@/shared/context/ToastContext';

interface SaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultProductId?: string;
}

const PAYMENT_OPTIONS = Object.entries(PAYMENT_METHODS).map(([value, label]) => ({
  value,
  label,
}));

const EMPTY_FORM = {
  productId: '',
  quantity: '1',
  discount: '0',
  customerName: '',
  paymentMethod: 'pix' as PaymentMethod,
  size: '',
  color: '',
  notes: '',
};

export function SaleModal({ isOpen, onClose, defaultProductId }: SaleModalProps) {
  const { state: productsState, updateStock } = useProductsContext();
  const { addSale } = useSalesContext();
  const { addDonation } = useDonations();
  const toast = useToast();

  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && defaultProductId) {
      setForm((prev) => ({ ...prev, productId: defaultProductId }));
    }
  }, [isOpen, defaultProductId]);

  const availableProducts = useMemo(
    () => productsState.products.filter((p) => p.isActive && p.quantity > 0),
    [productsState.products],
  );

  const selectedProduct = useMemo(
    () => availableProducts.find((p) => p.id === form.productId) ?? null,
    [availableProducts, form.productId],
  );

  const qty = Number(form.quantity) || 0;
  const discount = Math.min(100, Math.max(0, Number(form.discount) || 0));
  const subtotal = selectedProduct ? selectedProduct.price * qty : 0;
  const total = subtotal * (1 - discount / 100);

  function handleClose() {
    setForm({ ...EMPTY_FORM });
    setError('');
    onClose();
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (!selectedProduct) return setError('Selecione um produto.');
    if (qty < 1) return setError('Quantidade deve ser pelo menos 1.');
    if (qty > selectedProduct.quantity)
      return setError(`Estoque insuficiente (disponível: ${selectedProduct.quantity}).`);

    setSubmitting(true);
    try {
      await addSale({ ...form, discount: String(discount) }, selectedProduct);
      toast.success('Venda registrada com sucesso!');
      handleClose();
    } catch {
      setError('Erro ao registrar venda. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDonate() {
    setError('');

    if (!selectedProduct) return setError('Selecione um produto.');
    if (qty < 1) return setError('Quantidade deve ser pelo menos 1.');
    if (qty > selectedProduct.quantity)
      return setError(`Estoque insuficiente (disponível: ${selectedProduct.quantity}).`);

    setSubmitting(true);
    try {
      await addDonation({
        direction: 'doada',
        donorName: '',
        recipientName: form.customerName,
        description: `${qty}x ${selectedProduct.name}${form.size ? ` (${form.size})` : ''}${form.color ? ` — ${form.color}` : ''}`,
        category: selectedProduct.category === 'calcado' ? 'calcados' : 'roupas',
        productType: selectedProduct.name,
        monetaryValue: '0',
        notes: form.notes,
      });
      await updateStock(selectedProduct.id, -qty);
      toast.success('Doação a paciente registrada!');
      handleClose();
    } catch {
      setError('Erro ao registrar doação. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Registrar Venda ou Doação a Paciente"
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={handleClose} disabled={submitting}>
            Cancelar
          </Button>
          <Button
            variant="secondary"
            onClick={handleDonate}
            loading={submitting}
            disabled={submitting}
          >
            Doar a Paciente
          </Button>
          <Button type="submit" form="sale-form" loading={submitting}>
            Confirmar Venda
          </Button>
        </>
      }
    >
      <form id="sale-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && (
          <div
            role="alert"
            className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <Select
          label="Produto"
          value={form.productId}
          onChange={(e) =>
            setForm((p) => ({ ...p, productId: e.target.value, size: '', color: '' }))
          }
          options={availableProducts.map((p) => ({
            value: p.id,
            label: `${p.sku} — ${p.name} (${p.quantity} un. disponível)`,
          }))}
          placeholder="Selecione um produto…"
          required
        />

        {selectedProduct && (
          <div className="rounded-lg bg-indigo-50 px-4 py-3 text-sm text-indigo-800">
            <strong>Preço:</strong> {formatCurrency(selectedProduct.price)} •{' '}
            <strong>Estoque:</strong> {selectedProduct.quantity} un.
            {selectedProduct.sizes.length > 0 && (
              <span>
                {' '}
                • <strong>Tamanhos:</strong> {selectedProduct.sizes.join(', ')}
              </span>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Quantidade"
            type="number"
            min="1"
            max={selectedProduct?.quantity ?? 999}
            value={form.quantity}
            onChange={(e) => setForm((p) => ({ ...p, quantity: e.target.value }))}
            required
          />
          <Input
            label="Desconto (%)"
            type="number"
            min="0"
            max="100"
            value={form.discount}
            onChange={(e) => setForm((p) => ({ ...p, discount: e.target.value }))}
            hint="0 a 100"
          />
        </div>

        {qty > 0 && selectedProduct && (
          <div className="rounded-lg bg-gray-50 px-4 py-3 flex items-center justify-between text-sm">
            <span className="text-gray-600">
              {qty}x {formatCurrency(selectedProduct.price)}
              {discount > 0 && ` − ${discount}%`}
            </span>
            <span className="text-lg font-bold text-gray-900">{formatCurrency(total)}</span>
          </div>
        )}

        <Select
          label="Forma de pagamento"
          value={form.paymentMethod}
          onChange={(e) =>
            setForm((p) => ({ ...p, paymentMethod: e.target.value as PaymentMethod }))
          }
          options={PAYMENT_OPTIONS}
          required
        />

        <Input
          label="Nome do cliente / paciente"
          placeholder="Opcional"
          value={form.customerName}
          onChange={(e) => setForm((p) => ({ ...p, customerName: e.target.value }))}
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Tamanho"
            placeholder="M, G, 40…"
            value={form.size}
            onChange={(e) => setForm((p) => ({ ...p, size: e.target.value }))}
          />
          <Input
            label="Cor"
            placeholder="Branco, Azul…"
            value={form.color}
            onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))}
          />
        </div>
      </form>
    </Modal>
  );
}
