import { Product } from '../../types';
import { ProductCard } from '../ProductCard';
import { Button } from '../ui/button';
import { ImageWithFallback } from '../figma/ImageWithFallback';

interface HomePageProps {
  featuredProducts: Product[];
  onAddToCart: (product: Product) => void;
  onNavigate: (page: string) => void;
  onViewProduct: (productId: string) => void;
}

export function HomePage({ featuredProducts, onAddToCart, onNavigate, onViewProduct }: HomePageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      {/* Hero Section */}
      <section className="py-20 px-4 text-center bg-gradient-to-r from-amber-100 to-orange-100">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl text-amber-900 mb-6">
            Rękodzieło z Drewna
          </h1>
          <p className="text-lg md:text-xl text-amber-800 mb-8 max-w-2xl mx-auto">
            Odkryj unikalne, ręcznie wykonane dzieła z drewna. Każdy produkt to małe dzieło sztuki, 
            stworzone z pasją i dbałością o najdrobniejsze detale.
          </p>
          <Button 
            onClick={() => onNavigate('categories')}
            className="bg-amber-600 hover:bg-amber-700 text-white px-8 py-3 text-lg"
          >
            Przeglądaj Produkty
          </Button>
        </div>
      </section>

      {/* About Preview Section */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl text-amber-900 mb-6">
                Passion for Wood Crafting
              </h2>
              <p className="text-amber-800 mb-4">
                Witaj w moim świecie drewnianego rękodzieła! Jestem rzemieślnikiem z pasją, 
                który od ponad 10 lat tworzy unikalne dzieła z najpiękniejszych gatunków drewna.
              </p>
              <p className="text-amber-800 mb-6">
                Każdy produkt w mojej ofercie to rezultat godzin precyzyjnej pracy, 
                dbałości o jakość i miłości do tradycyjnych technik obróbki drewna.
              </p>
              <Button 
                variant="outline" 
                onClick={() => onNavigate('about')}
                className="border-amber-600 text-amber-600 hover:bg-amber-600 hover:text-white"
              >
                Poznaj moją historię
              </Button>
            </div>
            <div className="relative">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1675721128213-a9052641488e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b29kJTIwd29ya3Nob3AlMjB0b29sc3xlbnwxfHx8fDE3NTgwNTQ5Njh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Warsztat rzemieślniczy"
                className="rounded-lg shadow-lg w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 px-4 bg-amber-25">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl text-amber-900 mb-4">
              Polecane Produkty
            </h2>
            <p className="text-amber-700 text-lg">
              Odkryj nasze najpiękniejsze dzieła
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onViewProduct={onViewProduct}
              />
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Button 
              onClick={() => onNavigate('categories')}
              variant="outline"
              className="border-amber-600 text-amber-600 hover:bg-amber-600 hover:text-white px-8 py-3"
            >
              Zobacz wszystkie produkty
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div className="p-6">
              <div className="text-4xl mb-4">🌿</div>
              <h3 className="text-xl text-amber-900 mb-3">Naturalne Materiały</h3>
              <p className="text-amber-700">
                Używamy tylko najwyższej jakości drewna z certyfikowanych źródeł
              </p>
            </div>
            <div className="p-6">
              <div className="text-4xl mb-4">✋</div>
              <h3 className="text-xl text-amber-900 mb-3">Ręczne Wykonanie</h3>
              <p className="text-amber-700">
                Każdy produkt jest starannie wykonany ręcznie, bez użycia maszyn produkcyjnych
              </p>
            </div>
            <div className="p-6">
              <div className="text-4xl mb-4">🎨</div>
              <h3 className="text-xl text-amber-900 mb-3">Unikalne Wzory</h3>
              <p className="text-amber-700">
                Nasze projekty są oryginalne i nie znajdziesz ich nigdzie indziej
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}