import { Product } from '../types';
import { Button } from './ui/button';
import { Card, CardContent, CardFooter } from './ui/card';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { ShoppingCart } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onViewProduct?: (productId: string) => void;
}

export function ProductCard({ product, onAddToCart, onViewProduct }: ProductCardProps) {
  return (
    <Card className="group hover:shadow-lg transition-shadow duration-300 bg-white border-amber-200">
      <CardContent className="p-0">
        <div 
          className="aspect-square relative overflow-hidden rounded-t-lg cursor-pointer"
          onClick={() => onViewProduct?.(product.id)}
        >
          <ImageWithFallback
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {product.stockQuantity <= 3 && product.stockQuantity > 0 && (
            <div className="absolute top-2 right-2 bg-amber-500 text-white text-xs px-2 py-1 rounded-full">
              Ostatnie {product.stockQuantity} szt.
            </div>
          )}
          {product.stockQuantity === 0 && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <span className="text-white text-lg">Wyprzedane</span>
            </div>
          )}
        </div>
        
        <div 
          className="p-4 cursor-pointer"
          onClick={() => onViewProduct?.(product.id)}
        >
          <h3 className="text-lg text-amber-900 mb-2 line-clamp-2 hover:text-amber-700 transition-colors">
            {product.name}
          </h3>
          {product.subtitle && (
            <p className="text-amber-700 text-sm mb-3 line-clamp-3">
              {product.subtitle}
            </p>
          )}
          
          <div className="flex items-center justify-between mb-3">
            <span className="text-2xl text-amber-800">
              {product.price} zł
            </span>
            {product.weight && (
              <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded">
                {product.weight}g
              </span>
            )}
          </div>
          
          {product.dimensions && (
            <p className="text-xs text-amber-600 mb-3">
              Wymiary: {product.dimensions.length}×{product.dimensions.width}×{product.dimensions.height} cm
            </p>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-0">
        <Button
          onClick={() => onAddToCart(product)}
          disabled={product.stockQuantity === 0}
          className="w-full bg-amber-600 hover:bg-amber-700 text-white"
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          {product.stockQuantity === 0 ? 'Wyprzedane' : 'Dodaj do koszyka'}
        </Button>
      </CardFooter>
    </Card>
  );
}