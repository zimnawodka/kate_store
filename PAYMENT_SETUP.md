# 💳 Konfiguracja prawdziwych płatności

Obecnie sklep ma tylko **interfejs płatności** - to znaczy, że użytkownicy widzą formularze, ale pieniądze nigdzie nie trafiają. To jest normalne na etapie rozwoju!

## 🚨 **WAŻNE: Obecny stan**
- ✅ Interfejs użytkownika gotowy
- ✅ Formularze płatności działają
- ❌ Brak prawdziwej integracji z bankami
- ❌ Pieniądze nie są pobierane

## 🏦 **Jak dodać prawdziwe płatności:**

### **Opcja 1: PayU (Polecane dla Polski)**

#### Krok 1: Rejestracja
1. Idź na https://www.payu.pl/
2. Kliknij "Załóż konto sprzedawcy"
3. Wypełnij formularz (dane firmy/działalności)
4. Poczekaj na weryfikację (1-3 dni)

#### Krok 2: Otrzymaj klucze API
Po weryfikacji otrzymasz:
- `Client ID` (publiczny)
- `Client Secret` (tajny)
- `Merchant POS ID`

#### Krok 3: Dodaj zmienne środowiskowe
Stwórz plik `.env` w głównym folderze:
```env
REACT_APP_PAYU_CLIENT_ID=twoj_client_id
REACT_APP_PAYU_CLIENT_SECRET=twoj_client_secret
REACT_APP_PAYU_MERCHANT_ID=twoj_merchant_id
REACT_APP_PAYU_ENVIRONMENT=sandbox  # lub 'production'
```

#### Krok 4: Zainstaluj SDK
```bash
npm install axios
```

#### Krok 5: Skonfiguruj backend
PayU wymaga backend do obsługi notyfikacji o płatnościach.

---

### **Opcja 2: Przelewy24**

#### Krok 1: Rejestracja
1. Idź na https://www.przelewy24.pl/
2. Załóż konto merchant
3. Weryfikacja dokumentów

#### Krok 2: Integracja
```bash
npm install przelewy24-js
```

---

### **Opcja 3: Stripe (Międzynarodowe)**

#### Krok 1: Rejestracja
1. Idź na https://stripe.com/
2. Załóż konto
3. Weryfikuj firmę

#### Krok 2: Instalacja
```bash
npm install @stripe/stripe-js @stripe/react-stripe-js
```

---

## 💰 **Koszty prowizji:**

| Dostawca | Karty | BLIK | Przelewy | Opłata miesięczna |
|----------|-------|------|----------|-------------------|
| PayU | 2.9% | 0.5% | 0.5% | 0 zł |
| Przelewy24 | 2.5% | 0.5% | 0.5% | 0 zł |
| Stripe | 2.9% | - | - | 0 zł |
| Tpay | 2.2% | 0.4% | 0.4% | 0 zł |

## 🔧 **Co musisz mieć:**

### **Dla działalności gospodarczej:**
- NIP
- REGON  
- Konto bankowe firmowe
- Dokumenty rejestracyjne

### **Dla osób fizycznych:**
- Niektórzy dostawcy akceptują osoby fizyczne
- Wyższe prowizje
- Ograniczenia kwotowe

## 📋 **Następne kroki:**

1. **Wybierz dostawcę** (polecam PayU dla Polski)
2. **Zarejestruj się** i prześlij dokumenty
3. **Otrzymaj klucze API** (tryb testowy i produkcyjny)
4. **Zaimplementuj integrację** używając przykładu z `payment-service.ts`
5. **Przetestuj** w trybie sandbox
6. **Przełącz na produkcję** po testach

## 🧪 **Tryb testowy:**

Wszyscy dostawcy oferują tryb testowy gdzie możesz:
- Testować płatności bez prawdziwych pieniędzy
- Używać testowych numerów kart
- Sprawdzić cały przepływ

### Przykładowe dane testowe PayU:
- **Karta testowa:** 4444333322221111
- **Data ważności:** 12/25
- **CVV:** 123
- **BLIK testowy:** 777123

## ⚠️ **Bezpieczeństwo:**

- **NIGDY** nie przechowuj danych kart w swojej bazie
- Używaj tokenizacji dostawcy
- Wszystkie płatności przez HTTPS
- Klucze API tylko w zmiennych środowiskowych
- Backend do obsługi webhooków

## 🆘 **Potrzebujesz pomocy?**

1. **Dokumentacja PayU:** https://developers.payu.com/
2. **Dokumentacja Przelewy24:** https://developers.przelewy24.pl/
3. **Dokumentacja Stripe:** https://stripe.com/docs

---

**💡 Tip:** Zacznij od PayU w trybie testowym - to najłatwiejsze dla polskiego rynku!