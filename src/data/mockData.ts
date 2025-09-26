import { Product, Category, ShippingMethod } from '../types';

export const mockCategories: Category[] = [
  {
    id: '1',
    name: 'Obrazy',
    description: 'Ręcznie malowane obrazy na drewnie',
    image: 'https://images.unsplash.com/photo-1635607864915-b7c294e2f56a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b29kZW4lMjBwYWludGVkJTIwYXJ0fGVufDF8fHx8MTc1ODA1NDk2N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  {
    id: '2',
    name: 'Deski do krojenia',
    description: 'Funkcjonalne deski kuchenne z drewna',
    image: 'https://images.unsplash.com/photo-1666013942797-9daa4b8b3b4f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b29kZW4lMjBjdXR0aW5nJTIwYm9hcmR8ZW58MXx8fHwxNzU4MDMwNjcwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  {
    id: '3',
    name: 'Skrzynki i pudełka',
    description: 'Ozdobne skrzynki drewniane na biżuterię i pamiątki',
    image: 'https://images.unsplash.com/photo-1688975323433-48666b27afdd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b29kZW4lMjBqZXdlbHJ5JTIwYm94fGVufDF8fHx8MTc1ODA1NDk2OHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  {
    id: '4',
    name: 'Rękodzieło artystyczne',
    description: 'Unikalne drewniane dzieła sztuki',
    image: 'https://images.unsplash.com/photo-1661873482206-4e2fa0ba455d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b29kZW4lMjBjcmFmdHN8ZW58MXx8fHwxNzU3OTQwMDM5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  }
];

export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Obraz "Jesienne Liście"',
    description: 'Ręcznie malowany obraz na drewnie brzozowym przedstawiający jesienne liście. Każde dzieło jest unikalne i wykonane z największą starannością.',
    price: 450,
    category: '1',
    images: [
      'https://images.unsplash.com/photo-1635607864915-b7c294e2f56a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b29kZW4lMjBwYWludGVkJTIwYXJ0fGVufDF8fHx8MTc1ODA1NDk2N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    ],
    stockQuantity: 3,
    weight: 800,
    dimensions: { length: 40, width: 30, height: 2 },
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15')
  },
  {
    id: '2',
    name: 'Deska do krojenia Orzech',
    description: 'Funkcjonalna deska do krojenia wykonana z orzecha amerykańskiego. Naturalnie antybakteryjna, idealna do przygotowywania posiłków.',
    price: 180,
    category: '2',
    images: [
      'https://images.unsplash.com/photo-1666013942797-9daa4b8b3b4f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b29kZW4lMjBjdXR0aW5nJTIwYm9hcmR8ZW58MXx8fHwxNzU4MDMwNjcwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    ],
    stockQuantity: 12,
    weight: 1200,
    dimensions: { length: 35, width: 25, height: 3 },
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10')
  },
  {
    id: '3',
    name: 'Skrzynka na biżuterię',
    description: 'Elegancka skrzynka wykonana z drewna dębowego z ręcznie rzeźbionymi detalami. Wyściełana welurowym materiałem.',
    price: 320,
    category: '3',
    images: [
      'https://images.unsplash.com/photo-1688975323433-48666b27afdd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b29kZW4lMjBqZXdlbHJ5JTIwYm94fGVufDF8fHx8MTc1ODA1NDk2OHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    ],
    stockQuantity: 5,
    weight: 600,
    dimensions: { length: 20, width: 15, height: 8 },
    createdAt: new Date('2024-01-12'),
    updatedAt: new Date('2024-01-12')
  },
  {
    id: '4',
    name: 'Rzeźba "Ptaki w locie"',
    description: 'Artystyczna rzeźba przedstawiająca ptaki w locie, wykonana z drewna lipowego. Każdy element ręcznie rzeźbiony.',
    price: 680,
    category: '4',
    images: [
      'https://images.unsplash.com/photo-1661873482206-4e2fa0ba455d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b29kZW4lMjBjcmFmdHN8ZW58MXx8fHwxNzU3OTQwMDM5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    ],
    stockQuantity: 2,
    weight: 1500,
    dimensions: { length: 50, width: 20, height: 25 },
    createdAt: new Date('2024-01-08'),
    updatedAt: new Date('2024-01-08')
  }
];

export const mockShippingMethods: ShippingMethod[] = [
  {
    id: '1',
    name: 'Poczta Polska',
    description: 'Standardowa dostawa pocztą',
    price: 15,
    estimatedDays: 3,
    isActive: true
  },
  {
    id: '2',
    name: 'Kurier DPD',
    description: 'Szybka dostawa kurierem',
    price: 25,
    estimatedDays: 1,
    isActive: true
  },
  {
    id: '3',
    name: 'Odbiór osobisty',
    description: 'Odbiór w pracowni (Warszawa)',
    price: 0,
    estimatedDays: 0,
    isActive: true
  }
];