import { useState, useEffect } from 'react';
import { Product, Category, ShippingMethod } from '../../types';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { Alert, AlertDescription } from '../ui/alert';
import { Trash2, Edit, Plus, Save, LogOut, X, Star, Archive } from 'lucide-react';
import { apiService } from '../../utils/api';
import { ImageUpload } from '../ui/image-upload';
// Removed test storage helpers and buttons

interface AdminPageProps {
  products: Product[];
  categories: Category[];
  shippingMethods: ShippingMethod[];
  onRefreshData: () => void;
  onLogout: () => void;
  adminToken: string;
}

export function AdminPage({ 
  products, 
  categories, 
  shippingMethods,
  onRefreshData,
  onLogout,
  adminToken
}: AdminPageProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    subtitle: '',
    description: '',
    price: 0,
    category: '',
    images: [''],
    stockQuantity: 0,
    weight: 0,
    dimensions: {
      length: 0,
      width: 0,
      height: 0
    }
  });

  const [newCategory, setNewCategory] = useState<Partial<Category>>({
    name: '',
    description: '',
    image: ''
  });

  const [newShippingMethod, setNewShippingMethod] = useState<Partial<ShippingMethod>>({
    name: '',
    description: '',
    price: 0,
    estimatedDays: 0,
    isActive: true
  });

  const [editingProduct, setEditingProduct] = useState<string | null>(null);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editingShipping, setEditingShipping] = useState<string | null>(null);
  // Removed test storage checking state
  
  // Orders state
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [ordersFilter, setOrdersFilter] = useState<string>('active');

  const showSuccess = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const showError = (message: string) => {
    setError(message);
    setTimeout(() => setError(null), 5000);
  };

  // Orders management functions
  const loadOrders = async () => {
    if (!adminToken) return;
    setIsLoadingOrders(true);
    try {
      const result = await apiService.getOrders(adminToken);
      setOrders(result.orders || []);
    } catch (error) {
      console.error('Error loading orders:', error);
      showError('Błąd podczas ładowania zamówień');
    } finally {
      setIsLoadingOrders(false);
    }
  };

  // Load orders on component mount
  useEffect(() => {
    if (adminToken) {
      loadOrders();
    }
  }, [adminToken]);

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    setIsLoading(true);
    try {
      const statusToSet = newStatus === 'delivered' ? 'archived' : newStatus;
      await apiService.updateOrderStatus(orderId, statusToSet, adminToken);
      showSuccess(statusToSet === 'archived' ? 'Zamówienie zarchiwizowane' : 'Status zamówienia został zaktualizowany');
      loadOrders(); // Refresh orders
    } catch (error) {
      console.error('Error updating order status:', error);
      showError('Błąd podczas aktualizacji statusu zamówienia');
    } finally {
      setIsLoading(false);
    }
  };

  const handleArchiveOrder = async (orderId: string) => {
    setIsLoading(true);
    try {
      await apiService.updateOrderStatus(orderId, 'archived', adminToken);
      showSuccess('Zamówienie zarchiwizowane');
      loadOrders();
    } catch (error) {
      console.error('Error archiving order:', error);
      showError('Błąd podczas archiwizacji zamówienia');
    } finally {
      setIsLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pl-PL', {
      style: 'currency',
      currency: 'PLN'
    }).format(price);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-purple-100 text-purple-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'archived': return 'bg-gray-200 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Oczekujące';
      case 'processing': return 'W realizacji';
      case 'shipped': return 'Wysłane';
      case 'delivered': return 'Dostarczone';
      case 'cancelled': return 'Anulowane';
      case 'archived': return 'Zarchiwizowane';
      default: return status;
    }
  };

  const getFilteredOrders = () => {
    if (ordersFilter === 'active') {
      return orders.filter((o) => o.status !== 'archived');
    }
    if (ordersFilter === 'archived') {
      return orders.filter((o) => o.status === 'archived');
    }
    if (ordersFilter === 'all') {
      return orders;
    }
    return orders.filter((o) => o.status === ordersFilter);
  };

  const handleAddProduct = async () => {
    // Walidacja wymaganych pól
    if (!newProduct.name?.trim()) {
      showError('Nazwa produktu jest wymagana');
      return;
    }
    
    if (!newProduct.category) {
      showError('Kategoria produktu jest wymagana');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await apiService.createProduct({
        name: newProduct.name!,
        subtitle: newProduct.subtitle || '',
        description: newProduct.description || '',
        price: newProduct.price || 0,
        category: newProduct.category!,
        images: newProduct.images?.filter(img => img.trim()) || [],
        stockQuantity: newProduct.stockQuantity || 0,
        weight: newProduct.weight,
        dimensions: newProduct.dimensions
      }, adminToken);

      setNewProduct({
        name: '',
        subtitle: '',
        description: '',
        price: 0,
        category: '',
        images: [''],
        stockQuantity: 0,
        weight: 0,
        dimensions: {
          length: 0,
          width: 0,
          height: 0
        }
      });

      showSuccess('Produkt został dodany pomyślnie');
      onRefreshData();
    } catch (error) {
      console.error('Error adding product:', error);
      showError('Błąd podczas dodawania produktu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCategory = async () => {
    // Walidacja wymaganych pól
    if (!newCategory.name?.trim()) {
      showError('Nazwa kategorii jest wymagana');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await apiService.createCategory({
        name: newCategory.name!,
        description: newCategory.description || '',
        image: newCategory.image || ''
      }, adminToken);

      setNewCategory({
        name: '',
        description: '',
        image: ''
      });

      showSuccess('Kategoria została dodana pomyślnie');
      onRefreshData();
    } catch (error) {
      console.error('Error adding category:', error);
      showError('Błąd podczas dodawania kategorii');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddShippingMethod = async () => {
    // Walidacja wymaganych pól
    if (!newShippingMethod.name?.trim()) {
      showError('Nazwa metody dostawy jest wymagana');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await apiService.createShippingMethod({
        name: newShippingMethod.name!,
        description: newShippingMethod.description || '',
        price: newShippingMethod.price || 0,
        estimatedDays: newShippingMethod.estimatedDays || 0,
        isActive: newShippingMethod.isActive !== false
      }, adminToken);

      setNewShippingMethod({
        name: '',
        description: '',
        price: 0,
        estimatedDays: 0,
        isActive: true
      });

      showSuccess('Metoda dostawy została dodana pomyślnie');
      onRefreshData();
    } catch (error) {
      console.error('Error adding shipping method:', error);
      showError('Błąd podczas dodawania metody dostawy');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Czy na pewno chcesz usunąć ten produkt?')) return;

    setIsLoading(true);
    setError(null);

    try {
      await apiService.deleteProduct(id, adminToken);
      showSuccess('Produkt został usunięty pomyślnie');
      onRefreshData();
    } catch (error) {
      console.error('Error deleting product:', error);
      showError('Błąd podczas usuwania produktu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('Czy na pewno chcesz usunąć tę kategorię?')) return;

    setIsLoading(true);
    setError(null);

    try {
      await apiService.deleteCategory(id, adminToken);
      showSuccess('Kategoria została usunięta pomyślnie');
      onRefreshData();
    } catch (error) {
      console.error('Error deleting category:', error);
      showError('Błąd podczas usuwania kategorii');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteShippingMethod = async (id: string) => {
    if (!window.confirm('Czy na pewno chcesz usunąć tę metodę dostawy?')) return;

    setIsLoading(true);
    setError(null);

    try {
      await apiService.deleteShippingMethod(id, adminToken);
      showSuccess('Metoda dostawy została usunięta pomyślnie');
      onRefreshData();
    } catch (error) {
      console.error('Error deleting shipping method:', error);
      showError('Błąd podczas usuwania metody dostawy');
    } finally {
      setIsLoading(false);
    }
  };

  // Removed test storage handlers

  // Simplified system - no admin management functions needed

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product.id);
    setNewProduct({
      name: product.name || '',
      subtitle: product.subtitle || '',
      description: product.description || '',
      price: product.price || 0,
      category: product.category || '',
      images: product.images || [''],
      stockQuantity: product.stockQuantity || 0,
      weight: product.weight || 0,
      dimensions: product.dimensions || {
        length: 0,
        width: 0,
        height: 0
      }
    });
  };

  const handleSaveProduct = async () => {
    if (!editingProduct) return;

    // Walidacja wymaganych pól
    if (!newProduct.name?.trim()) {
      showError('Nazwa produktu jest wymagana');
      return;
    }
    
    if (!newProduct.category) {
      showError('Kategoria produktu jest wymagana');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await apiService.updateProduct(editingProduct, {
        name: newProduct.name!,
        subtitle: newProduct.subtitle || '',
        description: newProduct.description || '',
        price: newProduct.price || 0,
        category: newProduct.category!,
        images: newProduct.images?.filter(img => img.trim()) || [],
        stockQuantity: newProduct.stockQuantity || 0,
        weight: newProduct.weight,
        dimensions: newProduct.dimensions
      }, adminToken);

      handleCancelEdit();
      showSuccess('Produkt został zaktualizowany pomyślnie');
      onRefreshData();
    } catch (error) {
      console.error('Error updating product:', error);
      showError('Błąd podczas aktualizacji produktu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
    setEditingCategory(null);
    setEditingShipping(null);
    setNewProduct({
      name: '',
      subtitle: '',
      description: '',
      price: 0,
      category: '',
      images: [''],
      stockQuantity: 0,
      weight: 0,
      dimensions: {
        length: 0,
        width: 0,
        height: 0
      }
    });
    setNewCategory({
      name: '',
      description: '',
      image: ''
    });
    setNewShippingMethod({
      name: '',
      description: '',
      price: 0,
      estimatedDays: 0,
      isActive: true
    });
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category.id);
    setNewCategory({
      name: category.name,
      description: category.description,
      image: category.image
    });
  };

  const handleSaveCategory = async () => {
    if (!editingCategory) return;

    if (!newCategory.name?.trim()) {
      showError('Nazwa kategorii jest wymagana');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await apiService.updateCategory(editingCategory, {
        name: newCategory.name!,
        description: newCategory.description || '',
        image: newCategory.image || ''
      }, adminToken);

      handleCancelEdit();
      showSuccess('Kategoria została zaktualizowana pomyślnie');
      onRefreshData();
    } catch (error) {
      console.error('Error updating category:', error);
      showError('Błąd podczas aktualizacji kategorii');
    } finally {
      setIsLoading(false);
    }
  };



  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl text-amber-900 mb-2">Panel Administracyjny</h1>
            <p className="text-amber-700">Zarządzaj produktami, kategoriami i metodami dostawy</p>
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={onLogout}
              variant="outline" 
              className="border-amber-300 text-amber-700 hover:bg-amber-100"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Wyloguj
            </Button>
          </div>
        </div>

        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertDescription className="text-red-700">
              {error}
            </AlertDescription>
          </Alert>
        )}

        {successMessage && (
          <Alert className="mb-6 border-green-200 bg-green-50">
            <AlertDescription className="text-green-700">
              {successMessage}
            </AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="products" className="space-y-6">
          <TabsList className="flex w-full overflow-x-auto">
            <TabsTrigger value="products" className="flex-shrink-0">Produkty</TabsTrigger>
            <TabsTrigger value="categories" className="flex-shrink-0">Kategorie</TabsTrigger>
            <TabsTrigger value="shipping" className="flex-shrink-0">Dostawa</TabsTrigger>
            <TabsTrigger value="orders" className="flex-shrink-0">Zamówienia</TabsTrigger>
          </TabsList>

          {/* Products Tab */}
          <TabsContent value="products" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className={editingProduct ? "text-blue-900" : "text-amber-900"}>
                  {editingProduct ? 'Edytuj produkt' : 'Dodaj nowy produkt'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="product-name">Nazwa produktu</Label>
                    <Input
                      id="product-name"
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                      placeholder="Nazwa produktu"
                    />
                  </div>
                  <div>
                    <Label htmlFor="product-category">Kategoria</Label>
                    <Select 
                      value={newProduct.category} 
                      onValueChange={(value) => setNewProduct({...newProduct, category: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Wybierz kategorię" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="product-subtitle">Podtytuł (krótki opis)</Label>
                  <Input
                    id="product-subtitle"
                    value={newProduct.subtitle}
                    onChange={(e) => setNewProduct({...newProduct, subtitle: e.target.value})}
                    placeholder="Krótki opis wyświetlany na karcie produktu"
                  />
                </div>

                <div>
                  <Label htmlFor="product-description">Pełny opis</Label>
                  <Textarea
                    id="product-description"
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                    placeholder="Szczegółowy opis produktu (wyświetlany w szczegółach)"
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="product-price">Cena (zł)</Label>
                    <Input
                      id="product-price"
                      type="number"
                      value={newProduct.price || ''}
                      onChange={(e) => setNewProduct({...newProduct, price: Number(e.target.value)})}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="product-stock">Ilość w magazynie</Label>
                    <Input
                      id="product-stock"
                      type="number"
                      value={newProduct.stockQuantity || ''}
                      onChange={(e) => setNewProduct({...newProduct, stockQuantity: Number(e.target.value)})}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="product-weight">Waga (g)</Label>
                    <Input
                      id="product-weight"
                      type="number"
                      value={newProduct.weight || ''}
                      onChange={(e) => setNewProduct({...newProduct, weight: Number(e.target.value)})}
                      placeholder="0"
                    />
                  </div>
                </div>

                <div>
                  <Label>Wymiary (cm)</Label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="product-length">Długość</Label>
                      <Input
                        id="product-length"
                        type="number"
                        value={newProduct.dimensions?.length || ''}
                        onChange={(e) => setNewProduct({
                          ...newProduct, 
                          dimensions: {
                            ...newProduct.dimensions,
                            length: Number(e.target.value),
                            width: newProduct.dimensions?.width || 0,
                            height: newProduct.dimensions?.height || 0
                          }
                        })}
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <Label htmlFor="product-width">Szerokość</Label>
                      <Input
                        id="product-width"
                        type="number"
                        value={newProduct.dimensions?.width || ''}
                        onChange={(e) => setNewProduct({
                          ...newProduct, 
                          dimensions: {
                            ...newProduct.dimensions,
                            length: newProduct.dimensions?.length || 0,
                            width: Number(e.target.value),
                            height: newProduct.dimensions?.height || 0
                          }
                        })}
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <Label htmlFor="product-height">Wysokość</Label>
                      <Input
                        id="product-height"
                        type="number"
                        value={newProduct.dimensions?.height || ''}
                        onChange={(e) => setNewProduct({
                          ...newProduct, 
                          dimensions: {
                            ...newProduct.dimensions,
                            length: newProduct.dimensions?.length || 0,
                            width: newProduct.dimensions?.width || 0,
                            height: Number(e.target.value)
                          }
                        })}
                        placeholder="0"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <Label>Zdjęcia produktu</Label>
                  
                  {/* Stały panel do dodawania zdjęć - pełna szerokość */}
                  <div>
                    <ImageUpload
                      value=""
                      onChange={(value) => {
                        if (value.trim()) {
                          const currentImages = newProduct.images?.filter(img => img.trim()) || [];
                          setNewProduct({...newProduct, images: [...currentImages, value]});
                        }
                      }}
                      label="Dodaj nowe zdjęcie"
                      placeholder="URL zdjęcia lub wybierz plik z urządzenia"
                      disabled={isLoading}
                      hidePreview={true}
                    />
                  </div>

                  {/* Podgląd zdjęć w miniaturkach */}
                  {newProduct.images && newProduct.images.filter(img => img.trim()).length > 0 && (
                    <div className="space-y-3">
                      <Label className="text-sm text-amber-700">
                        Dodane zdjęcia ({newProduct.images.filter(img => img.trim()).length}) - kliknij na zdjęcie aby ustawić jako główne:
                      </Label>
                      <div className="flex flex-wrap gap-4">
                        {newProduct.images.filter(img => img.trim()).map((image, index) => (
                          <div key={index} className="relative group">
                            <div 
                              className={`relative w-24 h-24 border-2 rounded-lg overflow-hidden bg-amber-50 shadow-sm cursor-pointer transition-all hover:shadow-md ${
                                index === 0 
                                  ? 'border-amber-400 ring-2 ring-amber-200' 
                                  : 'border-amber-200 hover:border-amber-300'
                              }`}
                              onClick={() => {
                                // Przenieś wybrane zdjęcie na pierwszą pozycję
                                const updatedImages = [...(newProduct.images?.filter(img => img.trim()) || [])];
                                const selectedImage = updatedImages[index];
                                updatedImages.splice(index, 1);
                                updatedImages.unshift(selectedImage);
                                setNewProduct({...newProduct, images: updatedImages});
                              }}
                            >
                              <img
                                src={image}
                                alt={`Zdjęcie ${index + 1}`}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.src = `data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjZGQ2YjIwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuNSIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIyIj48cmVjdCB4PSIxMiIgeT0iMTIiIHdpZHRoPSI3MiIgaGVpZ2h0PSI3MiIgcng9IjYiLz48cGF0aCBkPSJtMTIgNjYgMTgtMTggMzYgMzYiLz48Y2lyY2xlIGN4PSI2NiIgY3k9IjMwIiByPSI2Ii8+PC9zdmc+`;
                                }}
                              />
                              
                              {/* Oznaczenie głównego zdjęcia - wewnątrz zdjęcia, lewy dolny róg */}
                              {index === 0 && (
                                <div className="absolute bottom-1 left-1 z-20">
                                  <div className="flex items-center gap-1 bg-amber-600 text-white text-xs px-1.5 py-0.5 rounded-md shadow-lg">
                                    <Star className="w-2.5 h-2.5 fill-current" />
                                    <span className="text-xs">Główne</span>
                                  </div>
                                </div>
                              )}
                            </div>
                            
                            {/* Przycisk usuwania - po prawej stronie na środku wysokości */}
                            <div
                              onClick={(e) => {
                                e.stopPropagation(); // Zapobiega wywołaniu onClick na kontenerze
                                const updatedImages = newProduct.images?.filter((_, i) => i !== index) || [];
                                setNewProduct({...newProduct, images: updatedImages});
                              }}
                              className="absolute right-1 top-1/2 transform -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white hover:bg-gray-100 border-2 border-red-500 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity shadow-lg flex items-center justify-center"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button 
                    key={editingProduct ? 'edit' : 'add'}
                    onClick={editingProduct ? handleSaveProduct : handleAddProduct} 
                    disabled={isLoading}
                    className={editingProduct ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-amber-600 hover:bg-amber-700 text-white"}
                    style={editingProduct ? {backgroundColor: '#2563eb'} : {backgroundColor: '#d97706'}}
                  >
                    {editingProduct ? (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        {isLoading ? 'Zapisywanie...' : 'Zapisz zmiany'}
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        {isLoading ? 'Dodawanie...' : 'Dodaj produkt'}
                      </>
                    )}
                  </Button>
                  {editingProduct && (
                    <Button 
                      onClick={handleCancelEdit} 
                      variant="outline"
                      disabled={isLoading}
                    >
                      Anuluj
                    </Button>
                  )}
                </div>

              </CardContent>
            </Card>



            <Card>
              <CardHeader>
                <CardTitle className="text-amber-900">Lista produktów ({products.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {products.map((product) => (
                    <div key={product.id} className="flex items-center justify-between p-4 border border-amber-200 rounded-lg">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-20 h-20 rounded-lg overflow-hidden bg-amber-100 flex-shrink-0 border border-amber-200">
                          <img 
                            src={product.images && product.images.length > 0 && product.images[0] 
                              ? product.images[0] 
                              : `data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4KCg==`
                            }
                            alt={product.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = `data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4KCg==`;
                            }}
                          />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg text-amber-900">{product.name}</h3>
                          {product.subtitle && (
                            <p className="text-amber-700 text-sm">{product.subtitle}</p>
                          )}
                          <div className="flex items-center gap-4 mt-2">
                            <Badge variant="secondary">{product.category}</Badge>
                            <span className="text-amber-800">{product.price} zł</span>
                            <span className="text-amber-600 text-sm">Magazyn: {product.stockQuantity}</span>
                            <span className="text-amber-500 text-sm">
                              📷 {product.images?.filter(img => img && img.trim()).length || 0} zdjęć
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => handleEditProduct(product)}
                          disabled={isLoading}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="icon" 
                          onClick={() => handleDeleteProduct(product.id)}
                          disabled={isLoading}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className={editingCategory ? "text-blue-900" : "text-amber-900"}>
                  {editingCategory ? 'Edytuj kategorię' : 'Dodaj nową kategorię'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="category-name">Nazwa kategorii</Label>
                  <Input
                    id="category-name"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({...newCategory, name: e.target.value})}
                    placeholder="Nazwa kategorii"
                  />
                </div>

                <div>
                  <Label htmlFor="category-description">Opis</Label>
                  <Textarea
                    id="category-description"
                    value={newCategory.description}
                    onChange={(e) => setNewCategory({...newCategory, description: e.target.value})}
                    placeholder="Opis kategorii"
                  />
                </div>

                <div className="space-y-4">
                  <Label>Zdjęcie kategorii</Label>
                  
                  {/* Panel do dodawania/zmiany zdjęcia kategorii */}
                  <div>
                    <ImageUpload
                      value=""
                      onChange={(value) => {
                        if (value.trim()) {
                          setNewCategory({...newCategory, image: value});
                        }
                      }}
                      label="Dodaj lub zmień zdjęcie"
                      placeholder="URL zdjęcia lub wybierz plik z urządzenia"
                      disabled={isLoading}
                      hidePreview={true}
                    />
                  </div>

                  {/* Podgląd zdjęcia kategorii */}
                  {newCategory.image && newCategory.image.trim() && (
                    <div className="space-y-3">
                      <Label className="text-sm text-amber-700">Aktualne zdjęcie kategorii:</Label>
                      <div className="flex gap-4">
                        <div className="relative group">
                          <div className="relative w-24 h-24 border-2 rounded-lg overflow-hidden bg-amber-50 shadow-sm border-amber-200">
                            <img
                              src={newCategory.image}
                              alt="Zdjęcie kategorii"
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src = `data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjZGQ2YjIwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuNSIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIyIj48cmVjdCB4PSIxMiIgeT0iMTIiIHdpZHRoPSI3MiIgaGVpZ2h0PSI3MiIgcng9IjYiLz48cGF0aCBkPSJtMTIgNjYgMTgtMTggMzYgMzYiLz48Y2lyY2xlIGN4PSI2NiIgY3k9IjMwIiByPSI2Ii8+PC9zdmc+`;
                              }}
                            />
                            
                            {/* Przycisk usuwania zdjęcia kategorii */}
                            <div
                              onClick={() => {
                                setNewCategory({...newCategory, image: ''});
                              }}
                              className="absolute right-1 top-1/2 transform -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white hover:bg-gray-100 border-2 border-red-500 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity shadow-lg flex items-center justify-center"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button 
                    key={editingCategory ? 'edit' : 'add'}
                    onClick={editingCategory ? handleSaveCategory : handleAddCategory} 
                    disabled={isLoading}
                    className={editingCategory ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-amber-600 hover:bg-amber-700 text-white"}
                    style={editingCategory ? {backgroundColor: '#2563eb'} : {backgroundColor: '#d97706'}}
                  >
                    {editingCategory ? (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        {isLoading ? 'Zapisywanie...' : 'Zapisz zmiany'}
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        {isLoading ? 'Dodawanie...' : 'Dodaj kategorię'}
                      </>
                    )}
                  </Button>
                  {editingCategory && (
                    <Button 
                      onClick={handleCancelEdit} 
                      variant="outline"
                      disabled={isLoading}
                    >
                      Anuluj
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-amber-900">Lista kategorii ({categories.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {categories.map((category) => (
                    <div key={category.id} className="flex items-center justify-between p-4 border border-amber-200 rounded-lg">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-20 h-20 rounded-lg overflow-hidden bg-amber-100 flex-shrink-0 border border-amber-200">
                          <img 
                            src={category.image || `data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4KCg==`}
                            alt={category.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = `data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4KCg==`;
                            }}
                          />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg text-amber-900">{category.name}</h3>
                          <p className="text-amber-700 text-sm">{category.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => handleEditCategory(category)}
                          disabled={isLoading}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="icon" 
                          onClick={() => handleDeleteCategory(category.id)}
                          disabled={isLoading}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Shipping Tab */}
          <TabsContent value="shipping" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-amber-900">Dodaj metodę dostawy</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="shipping-name">Nazwa metody</Label>
                    <Input
                      id="shipping-name"
                      value={newShippingMethod.name}
                      onChange={(e) => setNewShippingMethod({...newShippingMethod, name: e.target.value})}
                      placeholder="Nazwa metody dostawy"
                    />
                  </div>
                  <div>
                    <Label htmlFor="shipping-price">Cena (zł)</Label>
                    <Input
                      id="shipping-price"
                      type="number"
                      value={newShippingMethod.price || ''}
                      onChange={(e) => setNewShippingMethod({...newShippingMethod, price: Number(e.target.value)})}
                      placeholder="0"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="shipping-description">Opis</Label>
                  <Textarea
                    id="shipping-description"
                    value={newShippingMethod.description}
                    onChange={(e) => setNewShippingMethod({...newShippingMethod, description: e.target.value})}
                    placeholder="Opis metody dostawy"
                  />
                </div>

                <div>
                  <Label htmlFor="shipping-days">Czas dostawy (dni)</Label>
                  <Input
                    id="shipping-days"
                    type="number"
                    value={newShippingMethod.estimatedDays || ''}
                    onChange={(e) => setNewShippingMethod({...newShippingMethod, estimatedDays: Number(e.target.value)})}
                    placeholder="0"
                  />
                </div>

                <Button 
                  onClick={handleAddShippingMethod} 
                  disabled={isLoading}
                  className="bg-amber-600 hover:bg-amber-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {isLoading ? 'Dodawanie...' : 'Dodaj metodę dostawy'}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-amber-900">Metody dostawy ({shippingMethods.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {shippingMethods.map((method) => (
                    <div key={method.id} className="flex items-center justify-between p-4 border border-amber-200 rounded-lg">
                      <div className="flex-1">
                        <h3 className="text-lg text-amber-900">{method.name}</h3>
                        <p className="text-amber-700 text-sm">{method.description}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-amber-800">{method.price} zł</span>
                          <span className="text-amber-600 text-sm">{method.estimatedDays} dni</span>
                          <Badge variant={method.isActive ? "default" : "secondary"}>
                            {method.isActive ? "Aktywna" : "Nieaktywna"}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="icon" 
                          onClick={() => handleDeleteShippingMethod(method.id)}
                          disabled={isLoading}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-4">
                  <CardTitle className="text-amber-900">Zamówienia ({orders.length})</CardTitle>
                  <div className="flex items-center gap-2">
                    <Label className="text-amber-800">Filtr</Label>
                    <Select value={ordersFilter} onValueChange={setOrdersFilter}>
                      <SelectTrigger className="w-48">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Aktywne (bez archiwum)</SelectItem>
                        <SelectItem value="pending">Oczekujące</SelectItem>
                        <SelectItem value="processing">W realizacji</SelectItem>
                        <SelectItem value="shipped">Wysłane</SelectItem>
                        <SelectItem value="delivered">Dostarczone</SelectItem>
                        <SelectItem value="cancelled">Anulowane</SelectItem>
                        <SelectItem value="archived">Zarchiwizowane</SelectItem>
                        <SelectItem value="all">Wszystkie</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isLoadingOrders ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600 mx-auto"></div>
                    <p className="text-amber-700 mt-2">Ładowanie zamówień...</p>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-amber-700">Brak zamówień</p>
                    <p className="text-sm text-amber-600 mt-1">Zamówienia będą wyświetlane tutaj po złożeniu przez klientów</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {getFilteredOrders().map((order) => (
                      <div key={order.id} className="border border-amber-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="font-medium text-amber-900">Zamówienie #{order.id}</h3>
                            <p className="text-sm text-amber-600">
                              {new Date(order.createdAt).toLocaleDateString('pl-PL', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                          <Badge className={`${getStatusColor(order.status)} border-0`}>
                            {getStatusText(order.status)}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <h4 className="font-medium text-amber-900 mb-2">Dane klienta:</h4>
                            <div className="text-sm text-amber-700 space-y-1">
                              <p><strong>Imię i nazwisko:</strong> {order.customerInfo?.firstName} {order.customerInfo?.lastName}</p>
                              <p><strong>Email:</strong> {order.customerInfo?.email}</p>
                              <p><strong>Telefon:</strong> {order.customerInfo?.phone}</p>
                            </div>
                          </div>
                          <div>
                            <h4 className="font-medium text-amber-900 mb-2">Adres dostawy:</h4>
                            <div className="text-sm text-amber-700 space-y-1">
                              <p>{order.customerInfo?.address?.street}</p>
                              <p>{order.customerInfo?.address?.postalCode} {order.customerInfo?.address?.city}</p>
                              <p>{order.customerInfo?.address?.country}</p>
                            </div>
                          </div>
                        </div>

                        <div className="mb-4">
                          <h4 className="font-medium text-amber-900 mb-2">Produkty:</h4>
                          <div className="space-y-2">
                            {order.items?.map((item: any, index: number) => (
                              <div key={index} className="flex justify-between items-center text-sm">
                                <span className="text-amber-700">
                                  {item.productName} x {item.quantity}
                                </span>
                                <span className="text-amber-900 font-medium">
                                  {formatPrice(item.price * item.quantity)}
                                </span>
                              </div>
                            ))}
                          </div>
                          <div className="border-t border-amber-200 mt-2 pt-2">
                            <div className="flex justify-between items-center font-medium text-amber-900">
                              <span>Łącznie:</span>
                              <span>{formatPrice(order.total)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Select
                            value={order.status}
                            onValueChange={(newStatus) => handleUpdateOrderStatus(order.id, newStatus)}
                          >
                            <SelectTrigger className="w-48">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Oczekujące</SelectItem>
                              <SelectItem value="processing">W realizacji</SelectItem>
                              <SelectItem value="shipped">Wysłane</SelectItem>
                              <SelectItem value="delivered">Dostarczone</SelectItem>
                              <SelectItem value="cancelled">Anulowane</SelectItem>
                              <SelectItem value="archived">Zarchiwizowane</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button 
                            variant="outline" 
                            size="icon" 
                            onClick={() => handleArchiveOrder(order.id)}
                            title="Archiwizuj zamówienie"
                          >
                            <Archive className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-6 p-3 bg-amber-50 rounded-lg">
                  <div className="text-sm text-amber-700">
                    <p className="font-medium mb-1">Informacje o zamówieniach:</p>
                    <ul className="list-disc list-inside space-y-1 text-xs">
                      <li>Zamówienia są automatycznie zapisywane po złożeniu przez klientów</li>
                      <li>Możesz zmieniać status zamówienia używając listy rozwijanej</li>
                      <li>Klienci otrzymają powiadomienie o zmianie statusu (jeśli skonfigurowane)</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

        </Tabs>
      </div>
    </div>
  );
}