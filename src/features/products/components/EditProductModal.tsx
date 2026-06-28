import { useState, useEffect, type FormEvent } from 'react';
import { Modal } from '@/shared/components/Modal/Modal';
import { Button } from '@/shared/components/Button/Button';
import { Input } from '@/shared/components/Input/Input';
import { Select } from '@/shared/components/Select/Select';
import { ImageUpload } from '@/shared/components/ImageUpload/ImageUpload';
import {
  PRODUCT_CATEGORIES,
  CLOTHING_SIZES,
  type Product,
  type ProductCategory,
  type ClothingSize,
  type ProductFormData,
} from '@/entities/product.types';
import { useProductsContext } from '../context/ProductsContext';
import { useToast } from '@/shared/context/ToastContext';

interface EditProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
}

const CATEGORY_OPTIONS = Object.entries(PRODUCT_CATEGORIES).map(([value, label]) => ({
  value,
  label,
}));

interface FormErrors {
  name?: string;
  price?: string;
  quantity?: string;
}

export function EditProductModal({ isOpen, onClose, product }: EditProductModalProps) {
  const { updateProduct } = useProductsContext();
  const toast = useToast();
  const [form, setForm] = useState<ProductFormData>({
    sku: product.sku,
    name: product.name,
    description: product.description,
    category: product.category,
    sizes: product.sizes,
    colors: product.colors.join(', '),
    price: String(product.price),
    promoPrice: product.promoPrice ? String(product.promoPrice) : '',
    costPrice: String(product.costPrice),
    quantity: String(product.quantity),
    imageUrl: product.imageUrl ?? '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm({
        sku: product.sku,
        name: product.name,
        description: product.description,
        category: product.category,
        sizes: product.sizes,
        colors: product.colors.join(', '),
        price: String(product.price),
        promoPrice: product.promoPrice ? String(product.promoPrice) : '',
        costPrice: String(product.costPrice),
        quantity: String(product.quantity),
        imageUrl: product.imageUrl ?? '',
      });
      setErrors({});
    }
  }, [isOpen, product]);

  function validate(): boolean {
    const newErrors: FormErrors = {};
    if (!form.name.trim()) newErrors.name = 'Nome é obrigatório.';
    if (!form.price || Number(form.price) <= 0) newErrors.price = 'Preço deve ser maior que zero.';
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

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await updateProduct(product.id, form);
      toast.success('Produto atualizado com sucesso!');
      onClose();
    } catch {
      toast.error('Erro ao atualizar produto. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Editar: ${product.name}`}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancelar
          </Button>
          <Button type="submit" form="edit-product-form" loading={submitting}>
            Salvar Alterações
          </Button>
        </>
      }
    >
      <form id="edit-product-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">SKU</span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-gray-100 text-xs font-mono text-gray-700 select-all">
            {product.sku}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Categoria"
            value={form.category}
            onChange={(e) =>
              setForm((p) => ({ ...p, category: e.target.value as ProductCategory }))
            }
            options={CATEGORY_OPTIONS}
            required
          />
        </div>

        <Input
          label="Nome do produto"
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          error={errors.name}
          required
        />

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">Descrição</label>
          <textarea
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
            placeholder="0.00"
            value={form.promoPrice}
            onChange={(e) => setForm((p) => ({ ...p, promoPrice: e.target.value }))}
            hint="Opcional"
          />
        </div>
        <Input
          label="Quantidade em estoque"
          type="number"
          min="0"
          step="1"
          value={form.quantity}
          onChange={(e) => setForm((p) => ({ ...p, quantity: e.target.value }))}
          error={errors.quantity}
          required
        />
      </form>
    </Modal>
  );
}
