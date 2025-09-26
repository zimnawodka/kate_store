import { useState } from 'react';
import { CartItem, ShippingMethod, PaymentMethod } from '../../types';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { ArrowLeft, CreditCard, Smartphone, Building, Banknote, Shield, CheckCircle } from 'lucide-react';
import { CardPaymentForm, BlikPaymentForm, TransferPaymentForm, CashPaymentForm } from '../ui/payment-forms';
import { apiService } from '../../utils/api';

interface CheckoutPageProps {
  cartItems: CartItem[];
  shippingMethods: ShippingMethod[];
  onBack: () => void;
  onOrderComplete: (orderId: string) => void;
}

export function CheckoutPage({ 
  cartItems, 
  shippingMethods, 
  onBack, 
  onOrderComplete 
}: CheckoutPageProps) {
  const [selectedShipping, setSelectedShipping] = useState<string>(
    shippingMethods.find(method => method.isActive)?.id || shippingMethods[0]?.id || ''
  );
  const [selectedPayment, setSelectedPayment] = useState<string>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [customerInfo, setCustomerInfo] = useState({
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    address: {
      street: '',
      city: '',
      postalCode: '',
      country: 'Polska'
    }
  });

  const paymentMethods: PaymentMethod[] = [
    {
      id: 'card',
      name: 'Karta płatnicza',
      type: 'card',
      icon: '💳',
      description: 'Visa, Mastercard, American Express',
      isActive: true
    },
    {
      id: 'blik',
      name: 'BLIK',
      type: 'blik',
      icon: '📱',
      description: 'Płatność kodem z aplikacji bankowej',
      isActive: true
    },
    {
      id: 'transfer',
      name: 'Przelew bankowy',
      type: 'transfer',
      icon: '🏦',
      description: 'Tradycyjny przelew na konto',
      isActive: true
    },
    {
      id: 'cash',
      name: 'Płatność przy odbiorze',
      type: 'cash',
      icon: '💵',
      description: 'Zapłać gotówką kurierowi',
      isActive: true
    }
  ];

  const subtotal = cartItems.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const selectedShippingMethod = shippingMethods.find(method => method.id === selectedShipping);
  const shippingCost = selectedShippingMethod?.price || 0;
  const total = subtotal + shippingCost;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      // Symulacja procesu płatności
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Przygotuj dane zamówienia
      const orderData = {
        customerInfo,
        items: cartItems.map(item => ({
          productId: item.product.id,
          productName: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
          total: item.product.price * item.quantity
        })),
        shippingMethod: selectedShippingMethod,
        paymentMethod: paymentMethods.find(method => method.id === selectedPayment),
        subtotal,
        shippingCost,
        total,
        orderDate: new Date().toISOString()
      };

      console.log('Sending order to backend:', orderData);

      // Zapisz zamówienie w bazie danych
      const response = await apiService.createOrder(orderData);
      
      console.log('Backend response:', response);
      
      if (response.success) {
        console.log('Order completed successfully, calling onOrderComplete');
        onOrderComplete(response.orderId);
      } else {
        throw new Error('Błąd podczas zapisywania zamówienia');
      }
    } catch (error) {
      console.error('Payment error:', error);
      alert('Wystąpił błąd podczas przetwarzania zamówienia. Spróbuj ponownie.');
    } finally {
      setIsProcessing(false);
    }
  };

  const getPaymentIcon = (paymentId: string) => {
    switch (paymentId) {
      case 'card': return <CreditCard className="w-5 h-5" />;
      case 'blik': return <Smartphone className="w-5 h-5" />;
      case 'transfer': return <Building className="w-5 h-5" />;
      case 'cash': return <Banknote className="w-5 h-5" />;
      default: return <CreditCard className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      <div className="max-w-6xl mx-auto py-8 px-4">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={onBack}
            className="text-amber-700 hover:text-amber-900 hover:bg-amber-100"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Powrót do koszyka
          </Button>
        </div>

        <h1 className="text-3xl text-amber-900 mb-8">Finalizacja zamówienia</h1>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Forms */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Customer Information */}
              <Card className="border-amber-200">
                <CardHeader>
                  <CardTitle className="text-amber-900">Dane kontaktowe</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">Imię *</Label>
                      <Input
                        id="firstName"
                        required
                        value={customerInfo.firstName}
                        onChange={(e) => setCustomerInfo({
                          ...customerInfo,
                          firstName: e.target.value
                        })}
                        className="border-amber-300"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Nazwisko *</Label>
                      <Input
                        id="lastName"
                        required
                        value={customerInfo.lastName}
                        onChange={(e) => setCustomerInfo({
                          ...customerInfo,
                          lastName: e.target.value
                        })}
                        className="border-amber-300"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      required
                      value={customerInfo.email}
                      onChange={(e) => setCustomerInfo({
                        ...customerInfo,
                        email: e.target.value
                      })}
                      className="border-amber-300"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="phone">Telefon *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      required
                      value={customerInfo.phone}
                      onChange={(e) => setCustomerInfo({
                        ...customerInfo,
                        phone: e.target.value
                      })}
                      className="border-amber-300"
                      placeholder="+48 123 456 789"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Shipping Address */}
              <Card className="border-amber-200">
                <CardHeader>
                  <CardTitle className="text-amber-900">Adres dostawy</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="street">Ulica i numer *</Label>
                    <Input
                      id="street"
                      required
                      value={customerInfo.address.street}
                      onChange={(e) => setCustomerInfo({
                        ...customerInfo,
                        address: { ...customerInfo.address, street: e.target.value }
                      })}
                      className="border-amber-300"
                      placeholder="ul. Przykładowa 123/45"
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="city">Miasto *</Label>
                      <Input
                        id="city"
                        required
                        value={customerInfo.address.city}
                        onChange={(e) => setCustomerInfo({
                          ...customerInfo,
                          address: { ...customerInfo.address, city: e.target.value }
                        })}
                        className="border-amber-300"
                      />
                    </div>
                    <div>
                      <Label htmlFor="postalCode">Kod pocztowy *</Label>
                      <Input
                        id="postalCode"
                        required
                        value={customerInfo.address.postalCode}
                        onChange={(e) => setCustomerInfo({
                          ...customerInfo,
                          address: { ...customerInfo.address, postalCode: e.target.value }
                        })}
                        className="border-amber-300"
                        placeholder="00-000"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Shipping Method */}
              <Card className="border-amber-200">
                <CardHeader>
                  <CardTitle className="text-amber-900">Sposób dostawy</CardTitle>
                </CardHeader>
                <CardContent>
                  <RadioGroup value={selectedShipping} onValueChange={setSelectedShipping}>
                    {shippingMethods.filter(method => method.isActive).map((method) => (
                      <div key={method.id} className="flex items-center space-x-2 p-3 border border-amber-200 rounded-lg">
                        <RadioGroupItem value={method.id} id={method.id} />
                        <Label htmlFor={method.id} className="flex-1 cursor-pointer">
                          <div className="flex justify-between items-center">
                            <div>
                              <div className="font-medium text-amber-900">{method.name}</div>
                              <div className="text-sm text-amber-700">{method.description}</div>
                              <div className="text-xs text-amber-600">
                                Czas dostawy: {method.estimatedDays} {method.estimatedDays === 1 ? 'dzień' : 'dni'}
                              </div>
                            </div>
                            <div className="text-amber-900 font-semibold">
                              {method.price === 0 ? 'Gratis' : `${method.price} zł`}
                            </div>
                          </div>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card className="border-amber-200">
                <CardHeader>
                  <CardTitle className="text-amber-900">Sposób płatności</CardTitle>
                </CardHeader>
                <CardContent>
                  <RadioGroup value={selectedPayment} onValueChange={setSelectedPayment}>
                    {paymentMethods.filter(method => method.isActive).map((method) => (
                      <div key={method.id} className="flex items-center space-x-2 p-3 border border-amber-200 rounded-lg">
                        <RadioGroupItem value={method.id} id={method.id} />
                        <Label htmlFor={method.id} className="flex-1 cursor-pointer">
                          <div className="flex items-center space-x-3">
                            {getPaymentIcon(method.id)}
                            <div>
                              <div className="font-medium text-amber-900">{method.name}</div>
                              <div className="text-sm text-amber-700">{method.description}</div>
                            </div>
                          </div>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                  
                  {/* Payment Forms */}
                  {selectedPayment === 'card' && (
                    <CardPaymentForm onSubmit={() => {}} />
                  )}
                  {selectedPayment === 'blik' && (
                    <BlikPaymentForm onSubmit={() => {}} />
                  )}
                  {selectedPayment === 'transfer' && (
                    <TransferPaymentForm onSubmit={() => {}} total={total} />
                  )}
                  {selectedPayment === 'cash' && (
                    <CashPaymentForm onSubmit={() => {}} />
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Order Summary */}
            <div className="lg:col-span-1">
              <Card className="border-amber-200 sticky top-4">
                <CardHeader>
                  <CardTitle className="text-amber-900">Podsumowanie zamówienia</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Products */}
                  <div className="space-y-3">
                    {cartItems.map((item) => (
                      <div key={item.product.id} className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-amber-100 flex-shrink-0">
                          <ImageWithFallback
                            src={item.product.images?.[0] || ''}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm text-amber-900 truncate">{item.product.name}</div>
                          <div className="text-xs text-amber-700">Ilość: {item.quantity}</div>
                        </div>
                        <div className="text-sm text-amber-900 font-medium">
                          {(item.product.price * item.quantity).toFixed(2)} zł
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <hr className="border-amber-200" />
                  
                  <div className="flex justify-between text-amber-800">
                    <span>Produkty:</span>
                    <span>{subtotal.toFixed(2)} zł</span>
                  </div>
                  
                  <div className="flex justify-between text-amber-800">
                    <span>Dostawa:</span>
                    <span>{shippingCost === 0 ? 'Gratis' : `${shippingCost.toFixed(2)} zł`}</span>
                  </div>
                  
                  <hr className="border-amber-200" />
                  
                  <div className="flex justify-between text-lg text-amber-900 font-semibold">
                    <span>Razem:</span>
                    <span>{total.toFixed(2)} zł</span>
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white py-3"
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Przetwarzanie...
                      </>
                    ) : (
                      <>
                        <Shield className="w-4 h-4 mr-2" />
                        Zapłać {total.toFixed(2)} zł
                      </>
                    )}
                  </Button>
                  
                  <div className="text-xs text-amber-600 space-y-1">
                    <p className="flex items-center">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Bezpieczne płatności SSL
                    </p>
                    <p className="flex items-center">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Gwarancja zwrotu 14 dni
                    </p>
                    <p className="flex items-center">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Ręczne wykonanie z pasją
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}