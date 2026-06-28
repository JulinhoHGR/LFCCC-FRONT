import { useState, type FormEvent } from 'react';
import { Modal } from '@/shared/components/Modal/Modal';
import { Button } from '@/shared/components/Button/Button';
import { Input } from '@/shared/components/Input/Input';
import { Select } from '@/shared/components/Select/Select';
import { ImageUpload } from '@/shared/components/ImageUpload/ImageUpload';
import {
  PRODUCT_CATEGORIES,
  CLOTHING_SIZES,
  type ProductCategory,
  type ClothingSize,
  type ProductFormData,
} from '@/entities/product.types';
import { useProductsContext } from '../context/ProductsContext';
import { useToast } from '@/shared/context/ToastContext';

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORY_OPTIONS = Object.entries(PRODUCT_CATEGORIES).map(([value, label]) => ({
  value,
  label,
}));

const EMPTY_FORM: ProductFormData = {
  sku: '',
  name: '',
  description: '',
  category: 'camiseta',
  sizes: [],
  colors: '',
  price: '',
  promoPrice: '',
  costPrice: '',
  quantity: '',
  imageUrl: '',
};

interface FormErrors {
  name?: string;
  price?: string;
  quantity?: string;
}

export function AddProductModal({ isOpen, onClose }: AddProductModalProps) {
  const { addProduct } = useProductsContext();
  const toast = useToast();
  const [form, setForm] = useState<ProductFormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  function validate(): boolean {
    const newErrors: FormErrors = {};
    if (!form.name.trim()) newErrors.name = 'Nome é obrigatório.';
    if (!form.price || Number(form.price) <= 0)
      newErrors.price = 'Preço de venda deve ser maior que zero.';
    if (!form.quantity || Number(form.quantity) < 0)
      newErrors.quantity = 'Quantidade deve ser zero ou maior.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSizeToggle(size: ClothingSize) {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size],
    }));
  }

  function handleClose() {
    setForm(EMPTY_FORM);
    setErrors({});
    onClose();
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await addProduct(form);
      toast.success('Produto cadastrado com sucesso!');
      handleClose();
    } catch {
      toast.error('Erro ao salvar produto. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Novo Produto"
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={handleClose} disabled={submitting}>
            Cancelar
          </Button>
          <Button type="submit" form="add-product-form" loading={submitting}>
            Salvar Produto
          </Button>
        </>
      }
    >
      <form id="add-product-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Select
          label="Categoria"
          value={form.category}
          onChange={(e) => setForm((p) => ({ ...p, category: e.target.value as ProductCategory }))}
          options={CATEGORY_OPTIONS}
          required
        />

        <Input
          label="Nome do produto"
          placeholder="Ex: Camiseta Básica Branca"
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          error={errors.name}
          required
          autoFocus
        />

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">Descrição</label>
          <textarea
            placeholder="Descreva o produto brevemente…"
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            rows={2}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-700">Tamanhos disponíveis</label>
          <div className="flex flex-wrap gap-2">
            {CLOTHING_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => handleSizeToggle(size)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  form.sizes.includes(size)
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-gray-600 border-gray-300 hover:border-indigo-400'
                }`}
                aria-pressed={form.sizes.includes(size)}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        <Input
          label="Cores disponíveis"
          placeholder="Branco, Preto, Azul Marinho"
          value={form.colors}
          onChange={(e) => setForm((p) => ({ ...p, colors: e.target.value }))}
          hint="Separe as cores por vírgula"
        />

        <ImageUpload
          value={form.imageUrl}
          onChange={(url) => setForm((p) => ({ ...p, imageUrl: url }))}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Preço de venda (R$)"
            type="number"
            min="0"
            step="0.01"
            placeholder="49.90"
            value={form.price}
            onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
            error={errors.price}
            hint="Valor sugerido para arrecadação"
            required
          />
          <Input
            label="Preço promoção (R$)"
            type="number"
            min="0"
            step="0.01"
            placeholder="39.90"
            value={form.promoPrice}
            onChange={(e) => setForm((p) => ({ ...p, promoPrice: e.target.value }))}
            hint="Opcional"
          />
        </div>
        <Input
          label="Quantidade inicial"
          type="number"
          min="0"
          step="1"
          placeholder="50"
          value={form.quantity}
          onChange={(e) => setForm((p) => ({ ...p, quantity: e.target.value }))}
          error={errors.quantity}
          required
        />
      </form>
    </Modal>
  );
}
