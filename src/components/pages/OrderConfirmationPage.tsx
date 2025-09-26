import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { CheckCircle, Package, Mail, Phone } from 'lucide-react';

interface OrderConfirmationPageProps {
  orderId: string;
  onNavigateHome: () => void;
  onNavigateToCategories: () => void;
}

export function OrderConfirmationPage({ 
  orderId, 
  onNavigateHome, 
  onNavigateToCategories 
}: OrderConfirmationPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      <div className="max-w-4xl mx-auto py-16 px-4">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-3xl text-amber-900 mb-4">Dziękujemy za zamówienie!</h1>
          <p className="text-amber-700 text-lg">
            Twoje zamówienie zostało przyjęte i jest przetwarzane.
          </p>
        </div>

        <Card className="border-amber-200 mb-8">
          <CardHeader>
            <CardTitle className="text-amber-900 flex items-center">
              <Package className="w-5 h-5 mr-2" />
              Szczegóły zamówienia
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-amber-50 p-4 rounded-lg">
              <div className="text-sm text-amber-700 mb-1">Numer zamówienia:</div>
              <div className="text-lg font-mono text-amber-900 font-semibold">{orderId}</div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-amber-900 font-semibold mb-3">Co dalej?</h3>
                <div className="space-y-3 text-sm text-amber-700">
                  <div className="flex items-start space-x-2">
                    <div className="w-6 h-6 bg-amber-200 rounded-full flex items-center justify-center text-xs font-semibold text-amber-800 mt-0.5">1</div>
                    <div>
                      <div className="font-medium">Potwierdzenie email</div>
                      <div>Otrzymasz email z potwierdzeniem zamówienia</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-6 h-6 bg-amber-200 rounded-full flex items-center justify-center text-xs font-semibold text-amber-800 mt-0.5">2</div>
                    <div>
                      <div className="font-medium">Przygotowanie</div>
                      <div>Rozpoczynamy ręczne wykonanie Twojego produktu</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-6 h-6 bg-amber-200 rounded-full flex items-center justify-center text-xs font-semibold text-amber-800 mt-0.5">3</div>
                    <div>
                      <div className="font-medium">Wysyłka</div>
                      <div>Otrzymasz kod śledzenia przesyłki</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-6 h-6 bg-amber-200 rounded-full flex items-center justify-center text-xs font-semibold text-amber-800 mt-0.5">4</div>
                    <div>
                      <div className="font-medium">Dostawa</div>
                      <div>Ciesz się swoim unikalnym produktem!</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-amber-900 font-semibold mb-3">Potrzebujesz pomocy?</h3>
                <div className="space-y-3 text-sm text-amber-700">
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4" />
                    <span>kontakt@rekodzielo.pl</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4" />
                    <span>+48 123 456 789</span>
                  </div>
                  <div className="text-xs text-amber-600 mt-4">
                    <p>• Odpowiadamy w ciągu 24h</p>
                    <p>• Gwarancja zwrotu 14 dni</p>
                    <p>• Każdy produkt wykonany ręcznie</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={onNavigateHome}
              className="bg-amber-600 hover:bg-amber-700 text-white px-8 py-3"
            >
              Powrót na stronę główną
            </Button>
            <Button 
              onClick={onNavigateToCategories}
              variant="outline"
              className="border-amber-300 text-amber-700 hover:bg-amber-100 px-8 py-3"
            >
              Przeglądaj więcej produktów
            </Button>
          </div>
          
          <p className="text-sm text-amber-600 mt-8">
            Dziękujemy za wybór naszych ręcznie wykonanych produktów! 🎨
          </p>
        </div>
      </div>
    </div>
  );
}