import { CartItem, ShippingMethod } from '../../types';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';

interface CartPageProps {
  cartItems: CartItem[];
  shippingMethods: ShippingMethod[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onNavigate: (page: string) => void;
  onCheckout: () => void;
}

export function CartPage({ 
  cartItems, 
  shippingMethods, 
  onUpdateQuantity, 
  onRemoveItem, 
  onNavigate,
  onCheckout
}: CartPageProps) {
  const subtotal = cartItems.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const selectedShipping = shippingMethods.find(method => method.isActive) || shippingMethods[0];
  const total = subtotal + (selectedShipping?.price || 0);

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
        <div className="max-w-4xl mx-auto py-16 px-4 text-center">
          <div className="text-6xl mb-6">🛒</div>
          <h1 className="text-3xl text-amber-900 mb-4">Koszyk jest pusty</h1>
          <p className="text-amber-700 mb-8">
            Wygląda na to, że nie dodałeś jeszcze żadnych produktów do koszyka.
          </p>
          <Button 
            onClick={() => onNavigate('categories')}
            className="bg-amber-600 hover:bg-amber-700 text-white px-8 py-3"
          >
            <ShoppingBag className="w-5 h-5 mr-2" />
            Przeglądaj produkty
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      <div className="max-w-6xl mx-auto py-8 px-4">
        <h1 className="text-3xl text-amber-900 mb-8">Koszyk ({cartItems.length})</h1>
        
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <Card key={item.product.id} className="border-amber-200">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 flex-shrink-0">
                      <ImageWithFallback
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="w-full h-full object-cover rounded"
                      />
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="text-lg text-amber-900 mb-1">{item.product.name}</h3>
                      <p className="text-amber-700 text-sm mb-2">{item.product.description}</p>
                      <div className="flex items-center gap-4">
                        <span className="text-amber-800">{item.product.price} zł</span>
                        {item.product.weight && (
                          <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded">
                            {item.product.weight}g
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="flex items-center border border-amber-300 rounded">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onUpdateQuantity(item.product.id, Math.max(0, item.quantity - 1))}
                          className="h-8 w-8 text-amber-700 hover:bg-amber-100"
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="px-3 py-1 text-amber-900 min-w-[2rem] text-center">
                          {item.quantity}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                          className="h-8 w-8 text-amber-700 hover:bg-amber-100"
                          disabled={item.quantity >= item.product.stockQuantity}
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                      
                      <div className="text-right min-w-[80px]">
                        <div className="text-lg text-amber-900">
                          {(item.product.price * item.quantity).toFixed(2)} zł
                        </div>
                      </div>
                      
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => onRemoveItem(item.product.id)}
                        className="text-red-600 hover:text-red-700 border-red-300 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="border-amber-200 sticky top-4">
              <CardHeader>
                <CardTitle className="text-amber-900">Podsumowanie zamówienia</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-amber-800">
                  <span>Produkty:</span>
                  <span>{subtotal.toFixed(2)} zł</span>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm text-amber-800">Sposób dostawy:</label>
                  <Select defaultValue={selectedShipping?.id}>
                    <SelectTrigger className="border-amber-300">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {shippingMethods.filter(method => method.isActive).map((method) => (
                        <SelectItem key={method.id} value={method.id}>
                          <div className="flex justify-between w-full">
                            <span>{method.name}</span>
                            <span className="ml-4">{method.price === 0 ? 'Gratis' : `${method.price} zł`}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex justify-between text-amber-800">
                  <span>Dostawa:</span>
                  <span>{selectedShipping?.price === 0 ? 'Gratis' : `${selectedShipping?.price} zł`}</span>
                </div>
                
                <hr className="border-amber-200" />
                
                <div className="flex justify-between text-lg text-amber-900">
                  <span>Razem:</span>
                  <span>{total.toFixed(2)} zł</span>
                </div>
                
                <Button 
                  onClick={onCheckout}
                  className="w-full bg-amber-600 hover:bg-amber-700 text-white py-3"
                >
                  Przejdź do płatności
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full border-amber-300 text-amber-700 hover:bg-amber-100"
                  onClick={() => onNavigate('categories')}
                >
                  Kontynuuj zakupy
                </Button>
                
                <div className="text-xs text-amber-600 space-y-1">
                  <p>✓ Bezpieczne płatności</p>
                  <p>✓ Gwarancja zwrotu</p>
                  <p>✓ Ręczne wykonanie</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}