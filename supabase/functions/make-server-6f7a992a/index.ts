import { Hono } from "npm:hono@4.6.11";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2.47.3";

const app = new Hono();

app.use('*', cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'https://*.vercel.app', '*'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true
}));

app.use('*', logger(console.log));

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Simplified admin system - every authenticated user is an admin

// Helper functions for database operations using Supabase
async function kvGet(key: string) {
  try {
    const { data, error } = await supabase
      .from('kv_store_6f7a992a')
      .select('value')
      .eq('key', key)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('KV Get error:', error);
      return null;
    }

    return data?.value || null;
  } catch (error) {
    console.error('KV Get exception:', error);
    return null;
  }
}

async function kvSet(key: string, value: any) {
  try {
    const { error } = await supabase
      .from('kv_store_6f7a992a')
      .upsert({ key, value }, { onConflict: 'key' });

    if (error) {
      console.error('KV Set error:', error);
      throw error;
    }
  } catch (error) {
    console.error('KV Set exception:', error);
    throw error;
  }
}

async function kvDelete(key: string) {
  try {
    const { error } = await supabase
      .from('kv_store_6f7a992a')
      .delete()
      .eq('key', key);

    if (error) {
      console.error('KV Delete error:', error);
      throw error;
    }
  } catch (error) {
    console.error('KV Delete exception:', error);
    throw error;
  }
}

async function kvGetByPrefix(prefix: string) {
  try {
    const { data, error } = await supabase
      .from('kv_store_6f7a992a')
      .select('value')
      .like('key', `${prefix}%`);

    if (error) {
      console.error('KV GetByPrefix error:', error);
      return [];
    }

    return data?.map(item => item.value) || [];
  } catch (error) {
    console.error('KV GetByPrefix exception:', error);
    return [];
  }
}

// Helper function to verify admin authentication
async function verifyAdmin(authHeader: string | null) {
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.split(' ')[1];
  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      return null;
    }

    // Every authenticated user is an admin in this system
    // This is a shop admin panel, not a public application
    return { user, token };
  } catch (error) {
    console.error('Auth verification error:', error);
    return null;
  }
}

// Routes
app.get('/make-server-6f7a992a/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Public endpoint for testing
app.get('/make-server-6f7a992a/test', (c) => {
  return c.json({ message: 'Function is working!', timestamp: new Date().toISOString() });
});

// Auth routes
app.post('/make-server-6f7a992a/admin/setup', async (c) => {
  try {
    const { email, password } = await c.req.json();

    if (!email || !password) {
      return c.json({ error: 'Email i hasło są wymagane' }, 400);
    }

    // Create admin user
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: {
        name: 'Administrator',
        role: 'admin'
      },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.error('Admin setup error:', error);
      return c.json({ error: `Błąd podczas tworzenia administratora: ${error.message}` }, 400);
    }

    // In this simplified system, every user is automatically an admin

    return c.json({
      success: true,
      message: 'Konto administratora zostało utworzone pomyślnie',
      adminEmail: email
    });
  } catch (error) {
    console.error('Admin setup endpoint error:', error);
    return c.json({ error: 'Błąd serwera podczas tworzenia administratora' }, 500);
  }
});

app.post('/make-server-6f7a992a/admin/login', async (c) => {
  try {
    const { email, password } = await c.req.json();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      console.error('Login error:', error);
      return c.json({ error: 'Nieprawidłowe dane logowania' }, 401);
    }

    if (!data.user || !data.session) {
      return c.json({ error: 'Błąd logowania' }, 401);
    }

    // Every authenticated user is an admin in this shop system

    return c.json({
      token: data.session.access_token,
      user: data.user
    });
  } catch (error) {
    console.error('Login endpoint error:', error);
    return c.json({ error: 'Błąd serwera podczas logowania' }, 500);
  }
});

app.post('/make-server-6f7a992a/admin/verify', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const admin = await verifyAdmin(authHeader);

    if (!admin) {
      return c.json({ valid: false }, 401);
    }

    return c.json({ valid: true, user: admin.user });
  } catch (error) {
    console.error('Token verification error:', error);
    return c.json({ valid: false }, 500);
  }
});

// Products routes
app.get('/make-server-6f7a992a/products', async (c) => {
  try {
    const products = await kvGetByPrefix('product');
    return c.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    return c.json({ error: 'Błąd podczas pobierania produktów' }, 500);
  }
});

app.post('/make-server-6f7a992a/products', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const admin = await verifyAdmin(authHeader);

    if (!admin) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const productData = await c.req.json();
    const productId = `product:${Date.now()}`;

    const product = {
      id: productId.replace('product:', ''),
      ...productData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await kvSet(productId, product);
    return c.json(product);
  } catch (error) {
    console.error('Error creating product:', error);
    return c.json({ error: 'Błąd podczas tworzenia produktu' }, 500);
  }
});

app.put('/make-server-6f7a992a/products/:id', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const admin = await verifyAdmin(authHeader);

    if (!admin) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const productId = c.req.param('id');
    const updateData = await c.req.json();

    // Get existing product
    const existingProduct = await kvGet(`product:${productId}`);
    if (!existingProduct) {
      return c.json({ error: 'Produkt nie został znaleziony' }, 404);
    }

    // Update product
    const updatedProduct = {
      ...existingProduct,
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    await kvSet(`product:${productId}`, updatedProduct);
    return c.json(updatedProduct);
  } catch (error) {
    console.error('Error updating product:', error);
    return c.json({ error: 'Błąd podczas aktualizacji produktu' }, 500);
  }
});

// Categories routes
app.get('/make-server-6f7a992a/categories', async (c) => {
  try {
    const categories = await kvGetByPrefix('category');
    return c.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return c.json({ error: 'Błąd podczas pobierania kategorii' }, 500);
  }
});

// Shipping methods routes
app.get('/make-server-6f7a992a/shipping', async (c) => {
  try {
    const shippingMethods = await kvGetByPrefix('shipping');
    return c.json(shippingMethods);
  } catch (error) {
    console.error('Error fetching shipping methods:', error);
    return c.json({ error: 'Błąd podczas pobierania metod dostawy' }, 500);
  }
});

// Orders routes
app.get('/make-server-6f7a992a/admin/orders', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const admin = await verifyAdmin(authHeader);

    if (!admin) {
      return c.json({ error: 'Brak uprawnień administratora' }, 403);
    }

    const orders = await kvGetByPrefix('order');
    return c.json({ orders });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return c.json({ error: 'Błąd podczas pobierania zamówień' }, 500);
  }
});

app.put('/make-server-6f7a992a/admin/orders/status', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const admin = await verifyAdmin(authHeader);

    if (!admin) {
      return c.json({ error: 'Brak uprawnień administratora' }, 403);
    }

    const { orderId, status } = await c.req.json();

    if (!orderId || !status) {
      return c.json({ error: 'ID zamówienia i status są wymagane' }, 400);
    }

    // Get existing order
    const existingOrder = await kvGet(`order:${orderId}`);
    if (!existingOrder) {
      return c.json({ error: 'Zamówienie nie zostało znalezione' }, 404);
    }

    // Update order status
    const updatedOrder = {
      ...existingOrder,
      status,
      updatedAt: new Date().toISOString()
    };

    await kvSet(`order:${orderId}`, updatedOrder);

    return c.json({
      success: true,
      message: 'Status zamówienia został zaktualizowany',
      order: updatedOrder
    });
  } catch (error) {
    console.error('Error updating order status:', error);
    return c.json({ error: 'Błąd podczas aktualizacji statusu zamówienia' }, 500);
  }
});

// Create order (for checkout process)
app.post('/make-server-6f7a992a/orders', async (c) => {
  try {
    const orderData = await c.req.json();
    const orderId = Date.now().toString();

    console.log('Creating order with data:', JSON.stringify(orderData, null, 2));

    // Validate order items and check stock availability
    if (!orderData.items || !Array.isArray(orderData.items)) {
      console.log('Error: No items in order');
      return c.json({ error: 'Brak produktów w zamówieniu' }, 400);
    }

    // Check stock availability and reduce stock quantities
    for (const item of orderData.items) {
      console.log(`Processing item: ${JSON.stringify(item)}`);
      
      if (!item.productId || !item.quantity) {
        console.log('Error: Invalid item data');
        return c.json({ error: 'Nieprawidłowe dane produktu w zamówieniu' }, 400);
      }

      // Get current product
      const product = await kvGet(`product:${item.productId}`);
      console.log(`Current product: ${JSON.stringify(product)}`);
      
      if (!product) {
        console.log(`Error: Product ${item.productId} not found`);
        return c.json({ error: `Produkt o ID ${item.productId} nie został znaleziony` }, 404);
      }

      // Check if enough stock is available
      if (product.stockQuantity < item.quantity) {
        console.log(`Error: Insufficient stock for ${product.name}. Available: ${product.stockQuantity}, Requested: ${item.quantity}`);
        return c.json({ 
          error: `Niewystarczająca ilość produktu "${product.name}". Dostępne: ${product.stockQuantity}, Zamówione: ${item.quantity}` 
        }, 400);
      }

      // Reduce stock quantity
      const updatedProduct = {
        ...product,
        stockQuantity: product.stockQuantity - item.quantity,
        updatedAt: new Date().toISOString()
      };

      console.log(`Updating product ${product.name}: ${product.stockQuantity} -> ${updatedProduct.stockQuantity}`);
      await kvSet(`product:${item.productId}`, updatedProduct);
      
      // Verify the update
      const verifyProduct = await kvGet(`product:${item.productId}`);
      console.log(`Verified product after update: ${JSON.stringify(verifyProduct)}`);
    }

    const order = {
      id: orderId,
      ...orderData,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await kvSet(`order:${orderId}`, order);
    console.log(`Order created successfully: ${orderId}`);

    return c.json({
      success: true,
      message: 'Zamówienie zostało złożone pomyślnie i stan magazynowy został zaktualizowany',
      orderId,
      order
    });
  } catch (error) {
    console.error('Error creating order:', error);
    return c.json({ error: 'Błąd podczas składania zamówienia' }, 500);
  }
});

// Initialize store with sample data
app.post('/make-server-6f7a992a/init', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const admin = await verifyAdmin(authHeader);
    
    if (!admin) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    // Sample categories
    const sampleCategories = [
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

    // Sample products
    const sampleProducts = [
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
        createdAt: new Date('2024-01-15').toISOString(),
        updatedAt: new Date('2024-01-15').toISOString()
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
        createdAt: new Date('2024-01-10').toISOString(),
        updatedAt: new Date('2024-01-10').toISOString()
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
        stockQuantity: 23,
        weight: 82,
        dimensions: { length: 16, width: 9, height: 2 },
        createdAt: new Date('2024-01-12').toISOString(),
        updatedAt: new Date('2024-01-12').toISOString()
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
        createdAt: new Date('2024-01-08').toISOString(),
        updatedAt: new Date('2024-01-08').toISOString()
      }
    ];

    // Sample shipping methods
    const sampleShipping = [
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

    // Initialize data
    for (const category of sampleCategories) {
      await kvSet(`category:${category.id}`, category);
    }
    
    for (const product of sampleProducts) {
      await kvSet(`product:${product.id}`, product);
    }
    
    for (const method of sampleShipping) {
      await kvSet(`shipping:${method.id}`, method);
    }
    
    console.log('Store initialized with sample data');
    return c.json({ success: true, message: 'Store initialized with sample data' });
  } catch (error) {
    console.error('Error initializing store:', error);
    return c.json({ error: 'Błąd podczas inicializacji sklepu' }, 500);
  }
});

// Debug endpoint to check system state (public)
app.get('/make-server-6f7a992a/debug/kv', async (c) => {
  try {
    // Test database connection
    const testData = await kvGet('test_key');
    
    // Get all products to check what's in database
    const allProducts = await kvGetByPrefix('product');
    const allCategories = await kvGetByPrefix('category');
    const allOrders = await kvGetByPrefix('order');

    return c.json({
      message: 'System uproszczony - każdy użytkownik jest administratorem',
      database_connected: true,
      test_data: testData,
      products_count: allProducts.length,
      categories_count: allCategories.length,
      orders_count: allOrders.length,
      products: allProducts,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Debug error:', error);
    return c.json({
      message: 'System uproszczony - każdy użytkownik jest administratorem',
      database_connected: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Start the server
Deno.serve(app.fetch);