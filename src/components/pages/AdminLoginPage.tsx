import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '../ui/sheet';
import { Lock, User, AlertTriangle } from 'lucide-react';

interface AdminLoginPageProps {
  onLogin: (email: string, password: string) => Promise<void>;
  isLoading: boolean;
  error: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export function AdminLoginPage({ onLogin, isLoading, error, isOpen, onClose }: AdminLoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || isBlocked) return;
    
    try {
      await onLogin(email, password);
      // Reset attempts on successful login
      setLoginAttempts(0);
      setIsBlocked(false);
    } catch (error) {
      // Increment attempts on failed login
      const newAttempts = loginAttempts + 1;
      setLoginAttempts(newAttempts);
      
      if (newAttempts >= 3) {
        setIsBlocked(true);
      }
    }
  };

  const handleClose = () => {
    // Reset form and attempts when closing
    setEmail('');
    setPassword('');
    setLoginAttempts(0);
    setIsBlocked(false);
    onClose();
  };

  return (
    <Sheet open={isOpen} onOpenChange={handleClose}>
      <SheetContent side="bottom" className="h-auto max-h-[80vh]">
        <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            <div className="text-center mb-8">
              <div className="text-4xl mb-4">🔒</div>
              <h1 className="text-3xl text-amber-900 mb-2">Panel Administratora</h1>
              <p className="text-amber-700">Zaloguj się, aby zarządzać sklepem</p>
            </div>

            <Card className="border-amber-200 shadow-lg">
              <CardHeader>
                <CardTitle className="text-amber-900 text-center">Logowanie</CardTitle>
              </CardHeader>
              <CardContent>
                {/* Security Warning */}
                {loginAttempts > 0 && (
                  <Alert className={`mb-6 ${isBlocked ? 'border-red-200 bg-red-50' : 'border-amber-200 bg-amber-50'}`}>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription className={isBlocked ? 'text-red-700' : 'text-amber-700'}>
                      {isBlocked 
                        ? 'Zbyt wiele nieudanych prób logowania. Spróbuj ponownie później.'
                        : `Nieudane próby logowania: ${loginAttempts}/3`
                      }
                    </AlertDescription>
                  </Alert>
                )}

                {/* Error Alert */}
                {error && (
                  <Alert className="mb-6 border-red-200 bg-red-50">
                    <AlertDescription className="text-red-700">
                      {error}
                    </AlertDescription>
                  </Alert>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-amber-800">
                      Email
                    </Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-amber-600 w-4 h-4" />
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@example.com"
                        className="pl-10 border-amber-300 focus:border-amber-500"
                        disabled={isLoading || isBlocked}
                        required
                      />
                    </div>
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
                        disabled={isLoading || isBlocked}
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white"
                    disabled={isLoading || !email || !password || isBlocked}
                  >
                    {isLoading ? 'Logowanie...' : isBlocked ? 'Zablokowane' : 'Zaloguj się'}
                  </Button>
                </form>

                <div className="mt-6 text-center">
                  <p className="text-sm text-amber-600">
                    Dostęp tylko dla administratorów sklepu
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="mt-6 text-center">
              <p className="text-xs text-amber-600">
                🔐 Połączenie zabezpieczone SSL
              </p>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}