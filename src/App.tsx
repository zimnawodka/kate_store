import { useState, useEffect } from 'react';
import { Product, Category, ShippingMethod, CartItem } from './types';
import { Header } from './components/Header';
import { HomePage } from './components/pages/HomePage';
import { CategoriesPage } from './components/pages/CategoriesPage';
import { AboutPage } from './components/pages/AboutPage';
import { AdminPage } from './components/pages/AdminPage';
import { AdminLoginPage } from './components/pages/AdminLoginPage';
import { AdminSetupPage } from './components/pages/AdminSetupPage';
import { CartPage } from './components/pages/CartPage';
import { ProductDetailPage } from './components/pages/ProductDetailPage';
import { CheckoutPage } from './components/pages/CheckoutPage';
import { OrderConfirmationPage } from './components/pages/OrderConfirmationPage';
import { Button } from './components/ui/button';
import { User } from 'lucide-react';
import { apiService } from './utils/api';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [currentOrderId, setCurrentOrderId] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminLoginLoading, setAdminLoginLoading] = useState(false);
  const [adminLoginError, setAdminLoginError] = useState<string | null>(null);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [adminSetupLoading, setAdminSetupLoading] = useState(false);
  const [adminSetupError, setAdminSetupError] = useState<string | null>(null);
  const [adminSetupSuccess, setAdminSetupSuccess] = useState<string | null>(null);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);


  // Load data from API
  const loadData = async () => {
    try {
      setIsDataLoading(true);
      console.log('Loading data from API...');
      
      const [productsData, categoriesData, shippingData] = await Promise.all([
        apiService.getProducts(),
        apiService.getCategories(),
        apiService.getShippingMethods()
      ]);
      
      console.log('API Response:', {
        products: productsData.length,
        categories: categoriesData.length,
        shipping: shippingData.length
      });
      
      // Always use data from API, even if empty
      setProducts(productsData);
      setCategories(categoriesData);
      setShippingMethods(shippingData);
      
      // If no data exists and we have admin token, try to initialize
      if (productsData.length === 0 && categoriesData.length === 0 && shippingData.length === 0 && adminToken) {
        console.log('No data found in database, initializing with sample data...');
        try {
          await apiService.initializeStore(adminToken);
          // Reload data after initialization
          const [newProductsData, newCategoriesData, newShippingData] = await Promise.all([
            apiService.getProducts(),
            apiService.getCategories(),
            apiService.getShippingMethods()
          ]);
          console.log('After initialization:', {
            products: newProductsData.length,
            categories: newCategoriesData.length,
            shipping: newShippingData.length
          });
          setProducts(newProductsData);
          setCategories(newCategoriesData);
          setShippingMethods(newShippingData);
        } catch (initError) {
          console.error('Error initializing store:', initError);
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
      // Only use mock data as absolute fallback
      try {
        const { mockProducts, mockCategories, mockShippingMethods } = await import('./data/mockData');
        console.log('Using mock data as fallback');
        setProducts(mockProducts);
        setCategories(mockCategories);
        setShippingMethods(mockShippingMethods);
      } catch (mockError) {
        console.error('Error loading mock data:', mockError);
      }
    } finally {
      setIsDataLoading(false);
    }
  };

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, []);

  // Check for existing admin session
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      // Verify token validity
      apiService.verifyAdminToken(token)
        .then(result => {
          if (result.valid) {
            setAdminToken(token);
          } else {
            localStorage.removeItem('adminToken');
          }
        })
        .catch(() => {
          localStorage.removeItem('adminToken');
        });
    }
  }, []);

  const handleAdminLogin = async (email: string, password: string) => {
    setAdminLoginLoading(true);
    setAdminLoginError(null);

    try {
      const result = await apiService.adminLogin(email, password);
      setAdminToken(result.token);
      localStorage.setItem('adminToken', result.token);
      setIsAdminLoginOpen(false);
      setCurrentPage('admin');
      
      // Load data after successful login
      await loadData();
    } catch (error) {
      console.error('Login error:', error);
      setAdminLoginError('Nieprawidłowe dane logowania lub błąd serwera');
      throw error; // Re-throw to let AdminLoginPage handle attempt counting
    } finally {
      setAdminLoginLoading(false);
    }
  };

  const handleAdminLogout = () => {
    setAdminToken(null);
    localStorage.removeItem('adminToken');
    setCurrentPage('home');
  };

  const handleAdminSetup = async (email: string, password: string) => {
    setAdminSetupLoading(true);
    setAdminSetupError(null);
    setAdminSetupSuccess(null);

    try {
      const result = await apiService.adminSetup(email, password);
      setAdminSetupSuccess(result.message);
      
      // Clear the form and switch to login after a delay
      setTimeout(() => {
        setAdminSetupSuccess(null);
        setCurrentPage('adminLogin');
      }, 3000);
    } catch (error) {
      console.error('Setup error:', error);
      setAdminSetupError('Błąd podczas tworzenia konta administratora. Sprawdź logi serwera.');
    } finally {
      setAdminSetupLoading(false);
    }
  };



  const handleAddToCart = (product: Product) => {
    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.product.id === product.id);
      if (existingItem) {
        if (existingItem.quantity < product.stockQuantity) {
          return prevItems.map(item =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        }
        return prevItems;
      } else {
        return [...prevItems, { product, quantity: 1 }];
      }
    });
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    if (quantity === 0) {
      setCartItems(prevItems => prevItems.filter(item => item.product.id !== productId));
    } else {
      setCartItems(prevItems =>
        prevItems.map(item =>
          item.product.id === productId
            ? { ...item, quantity }
            : item
        )
      );
    }
  };

  const handleRemoveFromCart = (productId: string) => {
    setCartItems(prevItems => prevItems.filter(item => item.product.id !== productId));
  };

  const getTotalCartItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const handleNavigation = (page: string) => {
    if (page === 'admin' && !adminToken) {
      // Show login bottom sheet
      setIsAdminLoginOpen(true);
    } else if (page === 'admin' && adminToken) {
      // Go directly to admin page if already logged in
      setCurrentPage('admin');
    } else {
      setCurrentPage(page);
    }
  };

  const handleAdminButtonClick = () => {
    if (adminToken) {
      setCurrentPage('admin');
    } else {
      setIsAdminLoginOpen(true);
    }
  };


  const handleCloseAdminLogin = () => {
    setIsAdminLoginOpen(false);
    setAdminLoginError(null);
  };

  const renderCurrentPage = () => {
    if (currentPage === 'adminSetup') {
      return (
        <AdminSetupPage
          onSetup={handleAdminSetup}
          onBackToLogin={() => setCurrentPage('adminLogin')}
          isLoading={adminSetupLoading}
          error={adminSetupError}
          success={adminSetupSuccess}
        />
      );
    }

    if (isDataLoading) {
      return (
        <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl mb-4">⏳</div>
            <h2 className="text-2xl text-amber-900 mb-2">Ładowanie...</h2>
            <p className="text-amber-700">Pobieramy dane sklepu</p>
          </div>
        </div>
      );
    }

    switch (currentPage) {
      case 'home':
        return (
          <HomePage
            featuredProducts={products.slice(0, 4)}
            onAddToCart={handleAddToCart}
            onNavigate={handleNavigation}
            onViewProduct={(productId) => {
              setSelectedProductId(productId);
              setCurrentPage('product-detail');
            }}
          />
        );
      case 'categories':
        return (
          <CategoriesPage
            categories={categories}
            products={products}
            onAddToCart={handleAddToCart}
            onViewProduct={(productId) => {
              setSelectedProductId(productId);
              setCurrentPage('product-detail');
            }}
          />
        );
      case 'product-detail':
        const selectedProduct = products.find(p => p.id === selectedProductId);
        if (!selectedProduct) {
          setCurrentPage('categories');
          return null;
        }
        return (
          <ProductDetailPage
            product={selectedProduct}
            onAddToCart={handleAddToCart}
            onBack={() => setCurrentPage('categories')}
            onBuyNow={() => setCurrentPage('cart')}
          />
        );
      case 'about':
        return <AboutPage />;
      case 'admin':
        return adminToken ? (
          <AdminPage
            products={products}
            categories={categories}
            shippingMethods={shippingMethods}
            onRefreshData={loadData}
            onLogout={handleAdminLogout}
            adminToken={adminToken}
          />
        ) : null;
      case 'cart':
        return (
          <CartPage
            cartItems={cartItems}
            shippingMethods={shippingMethods}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveFromCart}
            onNavigate={handleNavigation}
            onCheckout={() => setCurrentPage('checkout')}
          />
        );
      case 'checkout':
        return (
          <CheckoutPage
            cartItems={cartItems}
            shippingMethods={shippingMethods}
            onBack={() => setCurrentPage('cart')}
            onOrderComplete={async (orderId) => {
              console.log('Order completed, orderId:', orderId);
              setCurrentOrderId(orderId);
              setCartItems([]); // Wyczyść koszyk po złożeniu zamówienia
              console.log('Refreshing product data after order...');
              // Odśwież dane produktów, żeby pokazać zaktualizowane stany magazynowe
              await loadData();
              console.log('Data refreshed, navigating to confirmation page');
              setCurrentPage('order-confirmation');
            }}
          />
        );
      case 'order-confirmation':
        return (
          <OrderConfirmationPage
            orderId={currentOrderId || ''}
            onNavigateHome={() => setCurrentPage('home')}
            onNavigateToCategories={() => setCurrentPage('categories')}
          />
        );
      default:
        return (
          <HomePage
            featuredProducts={products.slice(0, 4)}
            onAddToCart={handleAddToCart}
            onNavigate={handleNavigation}
            onViewProduct={(productId) => {
              setSelectedProductId(productId);
              setCurrentPage('product-detail');
            }}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {!['adminSetup'].includes(currentPage) && (
        <Header
          currentPage={currentPage}
          onNavigate={handleNavigation}
          cartItemsCount={getTotalCartItems()}
        />
      )}
      <main>
        {renderCurrentPage()}
      </main>

      {/* Admin Login Bottom Sheet */}
      <AdminLoginPage
        onLogin={handleAdminLogin}
        isLoading={adminLoginLoading}
        error={adminLoginError}
        isOpen={isAdminLoginOpen}
        onClose={handleCloseAdminLogin}
      />

      
      {/* Footer - only show if not on admin pages */}
      {!['adminSetup'].includes(currentPage) && (
        <footer className="bg-amber-900 text-amber-100 py-12 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-4 gap-8">
              <div>
                <h3 className="text-lg mb-4">Drewniane Rękodzieło</h3>
                <p className="text-sm text-amber-200">
                  Ręcznie wykonane dzieła z drewna, tworzone z pasją i dbałością o najdrobniejsze detale.
                </p>
              </div>
              <div>
                <h4 className="mb-4">Szybkie linki</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <button 
                      onClick={() => handleNavigation('home')}
                      className="text-amber-200 hover:text-amber-100 transition-colors"
                    >
                      Strona główna
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => handleNavigation('categories')}
                      className="text-amber-200 hover:text-amber-100 transition-colors"
                    >
                      Produkty
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => handleNavigation('about')}
                      className="text-amber-200 hover:text-amber-100 transition-colors"
                    >
                      O mnie
                    </button>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="mb-4">Kategorie</h4>
                <ul className="space-y-2 text-sm text-amber-200">
                  {categories.map((category) => (
                    <li key={category.id}>{category.name}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="mb-4">Kontakt</h4>
                <ul className="space-y-2 text-sm text-amber-200">
                  <li>📧 marcin@drewniane-rekodzieło.pl</li>
                  <li>📱 +48 123 456 789</li>
                  <li>📍 Warszawa, Polska</li>
                </ul>
                <div className="mt-4">
                  <Button
                    onClick={handleAdminButtonClick}
                    variant="outline"
                    size="sm"
                    className="text-amber-200 border-amber-700 hover:bg-amber-800 hover:text-amber-100 bg-transparent"
                  >
                    <User className="w-4 h-4 mr-2" />
                    Panel Administratora
                  </Button>
                </div>
              </div>
            </div>
            <div className="border-t border-amber-800 mt-8 pt-8 text-center text-sm text-amber-200">
              <p>&copy; 2024 Drewniane Rękodzieło. Wszystkie prawa zastrzeżone.</p>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}