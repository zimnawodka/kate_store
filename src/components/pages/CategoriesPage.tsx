import { useState } from 'react';
import { Product, Category } from '../../types';
import { ProductCard } from '../ProductCard';
import { CategoryCard } from '../CategoryCard';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

interface CategoriesPageProps {
  categories: Category[];
  products: Product[];
  onAddToCart: (product: Product) => void;
  onViewProduct: (productId: string) => void;
}

export function CategoriesPage({ categories, products, onAddToCart, onViewProduct }: CategoriesPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('name');

  const filteredProducts = products.filter(product => 
    selectedCategory === 'all' || product.category === selectedCategory
  );

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return a.price - b.price;
      case 'price-high':
        return b.price - a.price;
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'name':
      default:
        return a.name.localeCompare(b.name);
    }
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      {/* Page Header */}
      <section className="py-12 px-4 bg-gradient-to-r from-amber-100 to-orange-100">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-4xl text-amber-900 mb-4">
            Nasze Kategorie
          </h1>
          <p className="text-lg text-amber-800">
            Przeglądaj produkty według kategorii
          </p>
        </div>
      </section>

      {/* Categories Grid */}
      {selectedCategory === 'all' && (
        <section className="py-12 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl text-amber-900 mb-8 text-center">
              Wybierz kategorię
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {categories.map((category) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  onSelect={(categoryId) => setSelectedCategory(categoryId)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Products Section */}
      <section className="py-12 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Filters and Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div className="flex items-center gap-4">
              <h2 className="text-2xl text-amber-900">
                {selectedCategory === 'all' ? 'Wszystkie produkty' : 
                 categories.find(c => c.id === selectedCategory)?.name || 'Produkty'}
              </h2>
              {selectedCategory !== 'all' && (
                <Button
                  variant="outline"
                  onClick={() => setSelectedCategory('all')}
                  className="border-amber-300 text-amber-700 hover:bg-amber-100"
                >
                  Pokaż wszystkie
                </Button>
              )}
            </div>
            
            <div className="flex items-center gap-4">
              <span className="text-amber-700 text-sm">
                Znaleziono: {sortedProducts.length} produktów
              </span>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48 border-amber-300">
                  <SelectValue placeholder="Sortuj według" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">Nazwa A-Z</SelectItem>
                  <SelectItem value="price-low">Cena: od najniższej</SelectItem>
                  <SelectItem value="price-high">Cena: od najwyższej</SelectItem>
                  <SelectItem value="newest">Najnowsze</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Category Filter Buttons */}
          <div className="flex flex-wrap gap-2 mb-8">
            <Button
              variant={selectedCategory === 'all' ? 'default' : 'outline'}
              onClick={() => setSelectedCategory('all')}
              className={selectedCategory === 'all' ? 'bg-amber-600 hover:bg-amber-700' : 'border-amber-300 text-amber-700 hover:bg-amber-100'}
            >
              Wszystkie
            </Button>
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? 'default' : 'outline'}
                onClick={() => setSelectedCategory(category.id)}
                className={selectedCategory === category.id ? 'bg-amber-600 hover:bg-amber-700' : 'border-amber-300 text-amber-700 hover:bg-amber-100'}
              >
                {category.name}
              </Button>
            ))}
          </div>

          {/* Products Grid */}
          {sortedProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {sortedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={onAddToCart}
                  onViewProduct={onViewProduct}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-amber-700 text-lg">
                Brak produktów w tej kategorii
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}