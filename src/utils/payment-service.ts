// Przykład integracji z PayU (wymaga prawdziwych kluczy API)

interface PaymentData {
  amount: number;
  currency: string;
  description: string;
  customerEmail: string;
  customerName: string;
  orderId: string;
}

interface BlikPaymentData extends PaymentData {
  blikCode: string;
}

interface CardPaymentData extends PaymentData {
  cardNumber: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  cardholderName: string;
}

// UWAGA: To jest tylko przykład struktury!
// Musisz mieć prawdziwe klucze API od PayU/Przelewy24

export class PaymentService {
  private apiKey: string;
  private merchantId: string;
  private isTestMode: boolean;

  constructor() {
    // Te wartości musisz otrzymać od dostawcy płatności
    this.apiKey = process.env.REACT_APP_PAYU_API_KEY || 'test-key';
    this.merchantId = process.env.REACT_APP_PAYU_MERCHANT_ID || 'test-merchant';
    this.isTestMode = process.env.NODE_ENV !== 'production';
  }

  async processBlikPayment(paymentData: BlikPaymentData): Promise<{success: boolean, redirectUrl?: string, error?: string}> {
    try {
      // Przykład wywołania API PayU dla BLIK
      const response = await fetch('https://secure.snd.payu.com/api/v2_1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          notifyUrl: `${window.location.origin}/api/payment-notification`,
          customerIp: await this.getClientIP(),
          merchantPosId: this.merchantId,
          description: paymentData.description,
          currencyCode: paymentData.currency,
          totalAmount: Math.round(paymentData.amount * 100), // PayU wymaga groszy
          buyer: {
            email: paymentData.customerEmail,
            firstName: paymentData.customerName.split(' ')[0],
            lastName: paymentData.customerName.split(' ')[1] || '',
          },
          products: [{
            name: paymentData.description,
            unitPrice: Math.round(paymentData.amount * 100),
            quantity: 1
          }],
          payMethods: {
            payMethod: {
              type: 'BLIK_CODE',
              value: paymentData.blikCode
            }
          }
        })
      });

      const result = await response.json();
      
      if (result.status?.statusCode === 'SUCCESS') {
        return {
          success: true,
          redirectUrl: result.redirectUri
        };
      } else {
        return {
          success: false,
          error: result.status?.statusDesc || 'Błąd płatności'
        };
      }
    } catch (error) {
      console.error('BLIK payment error:', error);
      return {
        success: false,
        error: 'Błąd połączenia z systemem płatności'
      };
    }
  }

  async processCardPayment(paymentData: CardPaymentData): Promise<{success: boolean, redirectUrl?: string, error?: string}> {
    try {
      // Podobna logika dla płatności kartą
      // NIGDY nie wysyłaj danych karty bezpośrednio!
      // Użyj tokenizacji PayU/Stripe
      
      const response = await fetch('https://secure.snd.payu.com/api/v2_1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          // Konfiguracja dla płatności kartą
          notifyUrl: `${window.location.origin}/api/payment-notification`,
          customerIp: await this.getClientIP(),
          merchantPosId: this.merchantId,
          description: paymentData.description,
          currencyCode: paymentData.currency,
          totalAmount: Math.round(paymentData.amount * 100),
          buyer: {
            email: paymentData.customerEmail,
            firstName: paymentData.customerName.split(' ')[0],
            lastName: paymentData.customerName.split(' ')[1] || '',
          },
          products: [{
            name: paymentData.description,
            unitPrice: Math.round(paymentData.amount * 100),
            quantity: 1
          }]
        })
      });

      const result = await response.json();
      
      if (result.status?.statusCode === 'SUCCESS') {
        return {
          success: true,
          redirectUrl: result.redirectUri
        };
      } else {
        return {
          success: false,
          error: result.status?.statusDesc || 'Błąd płatności'
        };
      }
    } catch (error) {
      console.error('Card payment error:', error);
      return {
        success: false,
        error: 'Błąd połączenia z systemem płatności'
      };
    }
  }

  private async getClientIP(): Promise<string> {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch {
      return '127.0.0.1';
    }
  }

  // Metoda do weryfikacji statusu płatności
  async checkPaymentStatus(orderId: string): Promise<{status: string, isPaid: boolean}> {
    try {
      const response = await fetch(`https://secure.snd.payu.com/api/v2_1/orders/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        }
      });

      const result = await response.json();
      
      return {
        status: result.orders?.[0]?.status || 'UNKNOWN',
        isPaid: result.orders?.[0]?.status === 'COMPLETED'
      };
    } catch (error) {
      console.error('Payment status check error:', error);
      return {
        status: 'ERROR',
        isPaid: false
      };
    }
  }
}

// Singleton instance
export const paymentService = new PaymentService();

// UWAGA: To jest tylko przykład!
// Aby to działało naprawdę, musisz:
// 1. Zarejestrować się w PayU/Przelewy24
// 2. Otrzymać prawdziwe klucze API
// 3. Skonfigurować webhook endpoint
// 4. Dodać zmienne środowiskowe z kluczami
// 5. Zaimplementować backend do obsługi notyfikacji