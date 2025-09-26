import { Category } from '../types';
import { Card, CardContent } from './ui/card';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface CategoryCardProps {
  category: Category;
  onSelect: (categoryId: string) => void;
}

export function CategoryCard({ category, onSelect }: CategoryCardProps) {
  return (
    <Card 
      className="cursor-pointer group hover:shadow-lg transition-all duration-300 bg-white border-amber-200 hover:border-amber-300"
      onClick={() => onSelect(category.id)}
    >
      <CardContent className="p-0">
        <div className="aspect-[4/3] relative overflow-hidden rounded-t-lg">
          <ImageWithFallback
            src={category.image}
            alt={category.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          <div className="absolute bottom-4 left-4 text-white">
            <h3 className="text-xl mb-1">{category.name}</h3>
          </div>
        </div>
        
        <div className="p-4">
          <p className="text-amber-700 text-sm">
            {category.description}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}