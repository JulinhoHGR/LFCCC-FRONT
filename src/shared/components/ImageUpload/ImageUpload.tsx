import { useState, useRef, type ChangeEvent } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}

export function ImageUpload({ value, onChange, label = 'Foto do produto' }: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState('');

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileError('');

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setFileError('Formato não suportado. Use JPG, PNG, WebP ou GIF.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setFileError('Arquivo muito grande. Limite de 2 MB.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      const result = evt.target?.result;
      // Validate the data URL comes from an actual image MIME type
      if (typeof result === 'string' && result.startsWith('data:image/')) {
        onChange(result);
      } else {
        setFileError('Falha ao ler a imagem. Tente novamente.');
      }
    };
    reader.onerror = () => setFileError('Erro ao ler o arquivo.');
    reader.readAsDataURL(file);

    // Allow re-selecting the same file
    e.target.value = '';
  }

  function handleUrlChange(e: ChangeEvent<HTMLInputElement>) {
    setFileError('');
    onChange(e.target.value);
  }

  function handleClear() {
    setFileError('');
    onChange('');
  }

  const isDataUrl = value.startsWith('data:image/');
  const isExternalUrl = value.startsWith('http://') || value.startsWith('https://');
  const hasImage = isDataUrl || isExternalUrl;

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-gray-700">{label}</label>

      <div className="flex gap-3 items-start">
        {/* Thumbnail preview */}
        <div className="flex-shrink-0 w-20 h-20 rounded-lg border-2 border-dashed border-gray-300 overflow-hidden bg-gray-50 flex items-center justify-center">
          {hasImage ? (
            <img
              src={value}
              alt="Preview da imagem"
              className="w-full h-full object-cover"
              onError={handleClear}
            />
          ) : (
            <ImageIcon className="h-6 w-6 text-gray-300" aria-hidden="true" />
          )}
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-medium text-gray-700 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Fazer upload
            </button>
            {hasImage && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-xs font-medium text-red-600 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 transition-colors"
                aria-label="Remover imagem"
              >
                <X className="h-3 w-3" aria-hidden="true" />
                Remover
              </button>
            )}
          </div>

          <input
            type="url"
            placeholder="Ou cole a URL da imagem…"
            value={isDataUrl ? '' : value}
            onChange={handleUrlChange}
            className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Selecionar arquivo de imagem"
        tabIndex={-1}
      />

      {fileError && (
        <p role="alert" className="text-xs text-red-600">
          {fileError}
        </p>
      )}
      <p className="text-xs text-gray-400">JPG, PNG, WebP ou GIF · Máximo 2 MB</p>
    </div>
  );
}
