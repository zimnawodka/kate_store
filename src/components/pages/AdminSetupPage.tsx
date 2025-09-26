import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { Lock, User, Shield } from 'lucide-react';

interface AdminSetupPageProps {
  onSetup: (email: string, password: string) => Promise<void>;
  onBackToLogin: () => void;
  isLoading: boolean;
  error: string | null;
  success: string | null;
}

export function AdminSetupPage({ onSetup, onBackToLogin, isLoading, error, success }: AdminSetupPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || password !== confirmPassword) return;
    
    await onSetup(email, password);
  };

  const isValid = email && password && password === confirmPassword && password.length >= 6;

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-4xl mb-4">🛠️</div>
          <h1 className="text-3xl text-amber-900 mb-2">Konfiguracja Admina</h1>
          <p className="text-amber-700">Utwórz konto administratora dla swojego sklepu</p>
        </div>

        <Card className="border-amber-200 shadow-lg">
          <CardHeader>
            <CardTitle className="text-amber-900 text-center flex items-center justify-center gap-2">
              <Shield className="w-5 h-5" />
              Pierwsze uruchomienie
            </CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert className="mb-6 border-red-200 bg-red-50">
                <AlertDescription className="text-red-700">
                  {error}
                </AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="mb-6 border-green-200 bg-green-50">
                <AlertDescription className="text-green-700">
                  {success}
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-amber-800">
                  Email Administratora
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-amber-600 w-4 h-4" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@twojskle.pl"
                    className="pl-10 border-amber-300 focus:border-amber-500"
                    disabled={isLoading}
                    required
                  />
                </div>
                <p className="text-xs text-amber-600">
                  Ten email będzie używany do logowania do panelu administratora
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-amber-800">
                  Hasło
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-amber-600 w-4 h-4" />
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-10 border-amber-300 focus:border-amber-500"
                    disabled={isLoading}
                    minLength={6}
                    required
                  />
                </div>
                <p className="text-xs text-amber-600">
                  Minimum 6 znaków
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-amber-800">
                  Potwierdź hasło
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-amber-600 w-4 h-4" />
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-10 border-amber-300 focus:border-amber-500"
                    disabled={isLoading}
                    required
                  />
                </div>
                {password && confirmPassword && password !== confirmPassword && (
                  <p className="text-xs text-red-600">
                    Hasła nie są identyczne
                  </p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full bg-amber-600 hover:bg-amber-700 text-white"
                disabled={isLoading || !isValid}
              >
                {isLoading ? 'Tworzenie konta...' : 'Utwórz konto administratora'}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <Button
                variant="ghost"
                onClick={onBackToLogin}
                className="text-amber-700 hover:text-amber-800"
                disabled={isLoading}
              >
                Powrót do logowania
              </Button>
            </div>

            <div className="mt-4 p-4 bg-amber-50 rounded-lg">
              <p className="text-xs text-amber-700">
                <strong>Ważne:</strong> To konto będzie miało pełne uprawnienia administratora. 
                Zachowaj dane logowania w bezpiecznym miejscu.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 text-center">
          <p className="text-xs text-amber-600">
            🔐 Wszystkie dane są zabezpieczone i szyfrowane
          </p>
        </div>
      </div>
    </div>
  );
}