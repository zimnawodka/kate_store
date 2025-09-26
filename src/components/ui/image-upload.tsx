import { useState, useRef } from 'react';
import { Button } from './button';
import { Input } from './input';
import { Label } from './label';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { uploadImage } from '../../utils/storage';

interface ImageUploadProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  hidePreview?: boolean;
}

export function ImageUpload({ 
  value, 
  onChange, 
  label = "Zdjęcie", 
  placeholder = "URL zdjęcia lub wybierz plik",
  disabled = false,
  hidePreview = false 
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>(value);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const compressImage = (file: File): Promise<File> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        // Oblicz nowe wymiary (max 800px)
        const maxSize = 800;
        let { width, height } = img;
        
        if (width > height) {
          if (width > maxSize) {
            height = (height * maxSize) / width;
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = (width * maxSize) / height;
            height = maxSize;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        // Narysuj skompresowany obraz
        ctx?.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob((blob) => {
          if (blob) {
            const compressedFile = new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now()
            });
            resolve(compressedFile);
          } else {
            resolve(file);
          }
        }, 'image/jpeg', 0.8);
      };
      
      img.src = URL.createObjectURL(file);
    });
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Sprawdź czy to obraz
    if (!file.type.startsWith('image/')) {
      alert('Proszę wybrać plik obrazu (JPG, PNG, GIF, WebP)');
      return;
    }

    // Sprawdź rozmiar pliku (max 10MB przed kompresją)
    if (file.size > 10 * 1024 * 1024) {
      alert('Plik jest za duży. Maksymalny rozmiar to 10MB');
      return;
    }

    setIsUploading(true);

    try {
      // Kompresuj obraz jeśli jest większy niż 1MB
      let processedFile = file;
      if (file.size > 1024 * 1024) {
        processedFile = await compressImage(file);
      }

      // Konwertuj do base64 dla podglądu
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setPreviewUrl(result);
      };
      reader.readAsDataURL(processedFile);

      // Przesyłanie do Supabase Storage
      const imageUrl = await uploadImage(processedFile, 'products');
      onChange(imageUrl);
      
    } catch (error) {
      console.error('Błąd podczas przesyłania:', error);
      alert('Błąd podczas przesyłania pliku. Spróbuj ponownie.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleUrlChange = (url: string) => {
    onChange(url);
    setPreviewUrl(url);
  };

  const handleRemoveImage = () => {
    onChange('');
    setPreviewUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled && !isUploading) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (disabled || isUploading) return;
    
    const files = Array.from(e.dataTransfer.files);
    const imageFile = files.find(file => file.type.startsWith('image/'));
    
    if (imageFile) {
      // Symuluj event dla handleFileSelect
      const mockEvent = {
        target: { files: [imageFile] }
      } as React.ChangeEvent<HTMLInputElement>;
      
      await handleFileSelect(mockEvent);
    }
  };

  return (
    <div className="space-y-3">
      <Label>{label}</Label>
      
      {/* URL Input */}
      <div className="space-y-2">
        <Input
          type="url"
          value={value}
          onChange={(e) => handleUrlChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled || isUploading}
        />
        
        {/* File Upload */}
        <div className="flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            disabled={disabled || isUploading}
          />
          
          <div
            className={`flex-1 border-2 border-dashed rounded-lg p-4 transition-colors cursor-pointer ${
              isDragOver 
                ? 'border-amber-400 bg-amber-50' 
                : 'border-amber-300 hover:border-amber-400 hover:bg-amber-50'
            } ${disabled || isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !disabled && !isUploading && fileInputRef.current?.click()}
          >
            <div className="text-center">
              <Upload className="w-6 h-6 mx-auto mb-2 text-amber-600" />
              <p className="text-sm text-amber-700">
                {isUploading ? 'Przesyłanie...' : 'Kliknij lub przeciągnij plik tutaj'}
              </p>
              <p className="text-xs text-amber-600 mt-1">
                JPG, PNG, GIF, WebP (max 10MB)
              </p>
            </div>
          </div>
          

        </div>
      </div>

      {/* Image Preview - tylko jeśli hidePreview nie jest true */}
      {!hidePreview && (previewUrl || value) && (
        <div className="mt-3">
          <div className="relative w-32 h-32 border border-amber-200 rounded-lg overflow-hidden bg-amber-50">
            <img
              src={previewUrl || value}
              alt="Podgląd"
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                target.nextElementSibling?.classList.remove('hidden');
              }}
            />
            <div className="hidden absolute inset-0 flex items-center justify-center bg-amber-100">
              <div className="text-center text-amber-600">
                <ImageIcon className="w-8 h-8 mx-auto mb-1" />
                <p className="text-xs">Błąd ładowania</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <p className="text-xs text-amber-600">
        Wklej URL zdjęcia, wybierz plik lub przeciągnij go do obszaru powyżej. 
        Duże obrazy będą automatycznie skompresowane do 800px.
      </p>
    </div>
  );
}