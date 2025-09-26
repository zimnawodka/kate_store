import { useState } from 'react';
import { Input } from './input';
import { Label } from './label';
import { Button } from './button';
import { Card, CardContent } from './card';
import { CreditCard, Smartphone, Building, Banknote } from 'lucide-react';

interface CardPaymentFormProps {
  onSubmit: (data: any) => void;
}

export function CardPaymentForm({ onSubmit }: CardPaymentFormProps) {
  const [cardData, setCardData] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(cardData);
  };

  return (
    <Card className="border-amber-200 mt-4">
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="cardName">Imię i nazwisko na karcie</Label>
            <Input
              id="cardName"
              value={cardData.name}
              onChange={(e) => setCardData({...cardData, name: e.target.value})}
              placeholder="Jan Kowalski"
              className="border-amber-300"
              required
            />
          </div>
          
          <div>
            <Label htmlFor="cardNumber">Numer karty</Label>
            <Input
              id="cardNumber"
              value={cardData.number}
              onChange={(e) => {
                const value = e.target.value.replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim();
                if (value.replace(/\s/g, '').length <= 16) {
                  setCardData({...cardData, number: value});
                }
              }}
              placeholder="1234 5678 9012 3456"
              className="border-amber-300"
              required
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="cardExpiry">Data ważności</Label>
              <Input
                id="cardExpiry"
                value={cardData.expiry}
                onChange={(e) => {
                  let value = e.target.value.replace(/\D/g, '');
                  if (value.length >= 2) {
                    value = value.substring(0, 2) + '/' + value.substring(2, 4);
                  }
                  setCardData({...cardData, expiry: value});
                }}
                placeholder="MM/RR"
                className="border-amber-300"
                maxLength={5}
                required
              />
            </div>
            <div>
              <Label htmlFor="cardCvv">CVV</Label>
              <Input
                id="cardCvv"
                value={cardData.cvv}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '');
                  if (value.length <= 3) {
                    setCardData({...cardData, cvv: value});
                  }
                }}
                placeholder="123"
                className="border-amber-300"
                maxLength={3}
                required
              />
            </div>
          </div>
          
          <div className="text-xs text-amber-600 flex items-center space-x-2">
            <CreditCard className="w-4 h-4" />
            <span>Akceptujemy Visa, Mastercard, American Express</span>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

interface BlikPaymentFormProps {
  onSubmit: (data: any) => void;
}

export function BlikPaymentForm({ onSubmit }: BlikPaymentFormProps) {
  const [blikCode, setBlikCode] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ blikCode });
  };

  return (
    <Card className="border-amber-200 mt-4">
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="blikCode">Kod BLIK</Label>
            <Input
              id="blikCode"
              value={blikCode}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '');
                if (value.length <= 6) {
                  setBlikCode(value);
                }
              }}
              placeholder="123456"
              className="border-amber-300 text-center text-2xl tracking-widest"
              maxLength={6}
              required
            />
          </div>
          
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-start space-x-3">
              <Smartphone className="w-5 h-5 text-blue-600 mt-0.5" />
              <div className="text-sm text-blue-800">
                <div className="font-medium mb-1">Jak płacić BLIK-iem:</div>
                <ol className="list-decimal list-inside space-y-1 text-xs">
                  <li>Otwórz aplikację swojego banku</li>
                  <li>Wybierz opcję BLIK</li>
                  <li>Wygeneruj 6-cyfrowy kod</li>
                  <li>Wpisz kod powyżej i potwierdź płatność</li>
                </ol>
              </div>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

interface TransferPaymentFormProps {
  onSubmit: (data: any) => void;
  total: number;
}

export function TransferPaymentForm({ onSubmit, total }: TransferPaymentFormProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ method: 'transfer' });
  };

  return (
    <Card className="border-amber-200 mt-4">
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div className="bg-amber-50 p-4 rounded-lg">
            <div className="flex items-start space-x-3">
              <Building className="w-5 h-5 text-amber-600 mt-0.5" />
              <div className="text-sm text-amber-800">
                <div className="font-medium mb-2">Dane do przelewu:</div>
                <div className="space-y-1 text-xs font-mono">
                  <div><strong>Odbiorca:</strong> Rękodzielo Sp. z o.o.</div>
                  <div><strong>Numer konta:</strong> 12 3456 7890 1234 5678 9012 3456</div>
                  <div><strong>Kwota:</strong> {total.toFixed(2)} zł</div>
                  <div><strong>Tytuł:</strong> Zamówienie w sklepie Rękodzielo</div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="text-xs text-amber-600">
            <p>• Zamówienie zostanie zrealizowane po otrzymaniu płatności</p>
            <p>• Czas realizacji przelewu: 1-2 dni robocze</p>
            <p>• Otrzymasz email z potwierdzeniem wpłaty</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface CashPaymentFormProps {
  onSubmit: (data: any) => void;
}

export function CashPaymentForm({ onSubmit }: CashPaymentFormProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ method: 'cash' });
  };

  return (
    <Card className="border-amber-200 mt-4">
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-start space-x-3">
              <Banknote className="w-5 h-5 text-green-600 mt-0.5" />
              <div className="text-sm text-green-800">
                <div className="font-medium mb-2">Płatność przy odbiorze</div>
                <div className="text-xs space-y-1">
                  <p>• Zapłacisz kurierowi przy dostawie</p>
                  <p>• Możliwość płatności gotówką lub kartą</p>
                  <p>• Dodatkowa opłata: 5 zł</p>
                  <p>• Sprawdź produkt przed płatnością</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}