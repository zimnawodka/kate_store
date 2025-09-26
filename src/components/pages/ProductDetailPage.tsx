import { useState } from 'react';
import { Product } from '../../types';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { ShoppingCart, ArrowLeft, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';

interface ProductDetailPageProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onBack: () => void;
  onBuyNow?: (product: Product) => void;
}

export function ProductDetailPage({ product, onAddToCart, onBack, onBuyNow }: ProductDetailPageProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  
  // Filtruj puste obrazy
  const validImages = product.images?.filter(img => img && img.trim()) || [];
  const hasMultipleImages = validImages.length > 1;
  const hasAnyImages = validImages.length > 0;

  const nextImage = () => {
    if (hasMultipleImages) {
      setCurrentImageIndex((prev) => (prev + 1) % validImages.length);
    }
  };

  const prevImage = () => {
    if (hasMultipleImages) {
      setCurrentImageIndex((prev) => (prev - 1 + validImages.length) % validImages.length);
    }
  };

  const selectImage = (index: number) => {
    setCurrentImageIndex(index);
  };

  const increaseQuantity = () => {
    if (quantity < product.stockQuantity) {
      setQuantity(prev => prev + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      onAddToCart(product);
    }
  };

  const handleBuyNow = () => {
    for (let i = 0; i < quantity; i++) {
      onAddToCart(product);
    }
    if (onBuyNow) {
      onBuyNow(product);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Back Button */}
        <Button
          variant="outline"
          onClick={onBack}
          className="mb-6 border-amber-300 text-amber-700 hover:bg-amber-100"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Powrót do produktów
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Image Gallery - 2/3 width */}
          <div className="lg:col-span-2 space-y-4">
            {/* Main Image */}
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="aspect-square relative bg-amber-50">
                  <ImageWithFallback
                    src={hasAnyImages ? validImages[currentImageIndex] : ''}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Navigation Arrows */}
                  {hasMultipleImages && (
                    <>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={prevImage}
                        className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white border-amber-300"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={nextImage}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white border-amber-300"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </>
                  )}

                  {/* Image Counter */}
                  {hasMultipleImages && (
                    <div className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                      {currentImageIndex + 1} / {validImages.length}
                    </div>
                  )}

                  {/* Stock Status Overlay */}
                  {product.stockQuantity <= 3 && product.stockQuantity > 0 && (
                    <div className="absolute top-4 right-4 bg-amber-500 text-white text-sm px-3 py-1 rounded-full">
                      Ostatnie {product.stockQuantity} szt.
                    </div>
                  )}
                  {product.stockQuantity === 0 && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                      <span className="text-white text-2xl font-semibold">Wyprzedane</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Thumbnail Gallery */}
            {hasMultipleImages && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {validImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => selectImage(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                      index === currentImageIndex 
                        ? 'border-amber-500 ring-2 ring-amber-200' 
                        : 'border-amber-200 hover:border-amber-300'
                    }`}
                  >
                    <ImageWithFallback
                      src={image}
                      alt={`${product.name} - zdjęcie ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Purchase Panel - 1/3 width, sticky */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 space-y-4">
              {/* Product Title and Category */}
              <div>
                <Badge variant="secondary" className="mb-2">
                  {product.category}
                </Badge>
                <h1 className="text-2xl text-amber-900 mb-2 font-bold">
                  {product.name}
                </h1>
                {product.subtitle && (
                  <p className="text-amber-600 text-base mb-3">
                    {product.subtitle}
                  </p>
                )}
              </div>

              {/* Purchase Card */}
              <Card className="border-2 border-amber-200">
                <CardContent className="p-6">
                  {/* Price */}
                  <div className="mb-6">
                    <div className="text-3xl text-amber-800 font-bold mb-1">
                      {product.price} zł
                    </div>
                    <div className="text-sm text-amber-600">
                      za sztukę
                    </div>
                  </div>

                  {/* Stock Status */}
                  <div className="mb-6">
                    <div className="text-sm text-amber-600 mb-1">
                      Dostępność:
                    </div>
                    <div className={`font-semibold ${
                      product.stockQuantity > 5 ? 'text-green-600' :
                      product.stockQuantity > 0 ? 'text-amber-600' : 'text-red-600'
                    }`}>
                      {product.stockQuantity > 5 ? 'Dostępny' :
                       product.stockQuantity > 0 ? `Ostatnie ${product.stockQuantity} szt.` : 'Wyprzedane'}
                    </div>
                  </div>

                  {/* Quantity Selector */}
                  {product.stockQuantity > 0 && (
                    <div className="mb-6">
                      <div className="text-sm text-amber-600 mb-2">
                        Ilość:
                      </div>
                      <div className="flex items-center gap-3">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={decreaseQuantity}
                          disabled={quantity <= 1}
                          className="h-10 w-10 border-amber-300 text-amber-700 hover:bg-amber-100"
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <div className="flex-1 text-center">
                          <span className="text-lg font-semibold text-amber-900">
                            {quantity}
                          </span>
                        </div>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={increaseQuantity}
                          disabled={quantity >= product.stockQuantity}
                          className="h-10 w-10 border-amber-300 text-amber-700 hover:bg-amber-100"
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="text-xs text-amber-500 mt-1 text-center">
                        Dostępne: {product.stockQuantity} szt.
                      </div>
                    </div>
                  )}

                  {/* Total Price */}
                  {product.stockQuantity > 0 && quantity > 1 && (
                    <div className="mb-6 p-3 bg-amber-50 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-amber-700">Razem:</span>
                        <span className="text-xl font-bold text-amber-800">
                          {(product.price * quantity).toFixed(2)} zł
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Add to Cart Button */}
                  <Button
                    onClick={handleAddToCart}
                    disabled={product.stockQuantity === 0}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white py-3 text-lg font-semibold"
                  >
                    <ShoppingCart className="w-5 h-5 mr-2" />
                    {product.stockQuantity === 0 ? 'Wyprzedane' : 'Dodaj do koszyka'}
                  </Button>

                  {/* Buy Now Button */}
                  {product.stockQuantity > 0 && (
                    <Button
                      onClick={handleBuyNow}
                      variant="outline"
                      className="w-full mt-4 border-amber-600 text-amber-600 hover:bg-amber-600 hover:text-white py-3 text-lg font-semibold"
                    >
                      Kup teraz
                    </Button>
                  )}
                </CardContent>
              </Card>



              {/* Quick Info */}
              <Card>
                <CardContent className="p-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-green-600">✓</span>
                      <span className="text-amber-700">Darmowa dostawa od 200 zł</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-green-600">✓</span>
                      <span className="text-amber-700">30 dni na zwrot</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-green-600">✓</span>
                      <span className="text-amber-700">Gwarancja jakości</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Product Details Section - Full Width Below */}
        <div className="mt-12 space-y-8">

          {/* Product Description */}
          {product.description && (
            <Card>
              <CardContent className="p-6">
                <h3 className="text-xl text-amber-900 mb-4">Opis produktu</h3>
                <p className="text-amber-700 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Product Details */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-xl text-amber-900 mb-4">Szczegóły produktu</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  {product.weight && (
                    <div className="flex justify-between">
                      <span className="text-amber-700">Waga:</span>
                      <span className="text-amber-900">{product.weight}g</span>
                    </div>
                  )}
                  {product.dimensions && (
                    <div className="flex justify-between">
                      <span className="text-amber-700">Wymiary:</span>
                      <span className="text-amber-900">
                        {product.dimensions.length} × {product.dimensions.width} × {product.dimensions.height} cm
                      </span>
                    </div>
                  )}
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-amber-700">Kategoria:</span>
                    <span className="text-amber-900">{product.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-700">Stan magazynowy:</span>
                    <span className="text-amber-900">{product.stockQuantity} szt.</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Features */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-xl text-amber-900 mb-4">Dlaczego warto?</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="text-amber-600">🌿</div>
                  <span className="text-amber-700">Naturalne drewno najwyższej jakości</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-amber-600">✋</div>
                  <span className="text-amber-700">Ręcznie wykonane z dbałością o detale</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-amber-600">🎨</div>
                  <span className="text-amber-700">Unikalne wzornictwo</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-amber-600">📦</div>
                  <span className="text-amber-700">Bezpieczne pakowanie i szybka wysyłka</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}