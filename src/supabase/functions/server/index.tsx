import { Hono } from "npm:hono@4.6.11";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2.47.3";
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors({
  origin: '*',
  allowHeaders: ['*'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));

app.use('*', logger(console.log));

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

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
    
    // Check if user has admin role - support multiple admins
    let adminEmails = await kv.get('admin_emails');
    if (!adminEmails) {
      // Fallback: check old single admin email format for backward compatibility
      const singleAdminEmail = await kv.get('admin_email');
      if (singleAdminEmail) {
        adminEmails = [singleAdminEmail];
        // Migrate to new format
        await kv.set('admin_emails', adminEmails);
        await kv.delete('admin_email');
      } else {
        // Final fallback to environment variable
        const envAdminEmail = Deno.env.get('ADMIN_EMAIL') || 'admin@example.com';
        adminEmails = [envAdminEmail];
      }
    }
    
    if (!adminEmails.includes(user.email)) {
      return null;
    }
    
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
    
    // Add admin email to the list of admin emails
    let adminEmails = await kv.get('admin_emails');
    console.log('Setup - Before setup, adminEmails:', adminEmails);
    
    if (!adminEmails) {
      // Check if there's an old single admin email to migrate
      const singleAdminEmail = await kv.get('admin_email');
      if (singleAdminEmail) {
        adminEmails = [singleAdminEmail];
        await kv.delete('admin_email'); // Remove old format
        console.log('Setup - Migrated from old format:', singleAdminEmail);
      } else {
        adminEmails = [];
        console.log('Setup - Starting with empty list');
      }
    }
    
    // Add new admin email if not already present
    if (!adminEmails.includes(email)) {
      adminEmails.push(email);
      console.log('Setup - After adding, adminEmails:', adminEmails);
      await kv.set('admin_emails', adminEmails);
      console.log('Setup - Saved to KV store');
    } else {
      console.log('Setup - Email already exists in list');
    }
    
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
    
    // Check admin role - support multiple admins
    let adminEmails = await kv.get('admin_emails');
    if (!adminEmails) {
      // Fallback: check old single admin email format for backward compatibility
      const singleAdminEmail = await kv.get('admin_email');
      if (singleAdminEmail) {
        adminEmails = [singleAdminEmail];
        // Migrate to new format
        await kv.set('admin_emails', adminEmails);
        await kv.delete('admin_email');
      } else {
        // Final fallback to environment variable
        const envAdminEmail = Deno.env.get('ADMIN_EMAIL') || 'admin@example.com';
        adminEmails = [envAdminEmail];
      }
    }
    
    if (!adminEmails.includes(data.user.email)) {
      console.error(`Access denied for ${data.user.email}. Admin emails are: ${adminEmails.join(', ')}`);
      return c.json({ error: 'Brak uprawnień administratora' }, 403);
    }
    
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
    const products = await kv.getByPrefix('product:');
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
    
    await kv.set(productId, product);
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
    
    const id = c.req.param('id');
    const updateData = await c.req.json();
    
    const existing = await kv.get(`product:${id}`);
    if (!existing) {
      return c.json({ error: 'Produkt nie został znaleziony' }, 404);
    }
    
    const product = {
      ...existing,
      ...updateData,
      id,
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`product:${id}`, product);
    return c.json(product);
  } catch (error) {
    console.error('Error updating product:', error);
    return c.json({ error: 'Błąd podczas aktualizacji produktu' }, 500);
  }
});

app.delete('/make-server-6f7a992a/products/:id', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const admin = await verifyAdmin(authHeader);
    
    if (!admin) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const id = c.req.param('id');
    await kv.del(`product:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting product:', error);
    return c.json({ error: 'Błąd podczas usuwania produktu' }, 500);
  }
});

// Categories routes
app.get('/make-server-6f7a992a/categories', async (c) => {
  try {
    const categories = await kv.getByPrefix('category:');
    return c.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return c.json({ error: 'Błąd podczas pobierania kategorii' }, 500);
  }
});

app.post('/make-server-6f7a992a/categories', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const admin = await verifyAdmin(authHeader);
    
    if (!admin) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const categoryData = await c.req.json();
    const categoryId = `category:${Date.now()}`;
    
    const category = {
      id: categoryId.replace('category:', ''),
      ...categoryData
    };
    
    await kv.set(categoryId, category);
    return c.json(category);
  } catch (error) {
    console.error('Error creating category:', error);
    return c.json({ error: 'Błąd podczas tworzenia kategorii' }, 500);
  }
});

app.put('/make-server-6f7a992a/categories/:id', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const admin = await verifyAdmin(authHeader);
    
    if (!admin) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const id = c.req.param('id');
    const updateData = await c.req.json();
    
    const existing = await kv.get(`category:${id}`);
    if (!existing) {
      return c.json({ error: 'Kategoria nie została znaleziona' }, 404);
    }
    
    const category = {
      ...existing,
      ...updateData,
      id
    };
    
    await kv.set(`category:${id}`, category);
    return c.json(category);
  } catch (error) {
    console.error('Error updating category:', error);
    return c.json({ error: 'Błąd podczas aktualizacji kategorii' }, 500);
  }
});

app.delete('/make-server-6f7a992a/categories/:id', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const admin = await verifyAdmin(authHeader);
    
    if (!admin) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const id = c.req.param('id');
    await kv.del(`category:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting category:', error);
    return c.json({ error: 'Błąd podczas usuwania kategorii' }, 500);
  }
});

// Shipping methods routes
app.get('/make-server-6f7a992a/shipping', async (c) => {
  try {
    const shippingMethods = await kv.getByPrefix('shipping:');
    return c.json(shippingMethods);
  } catch (error) {
    console.error('Error fetching shipping methods:', error);
    return c.json({ error: 'Błąd podczas pobierania metod dostawy' }, 500);
  }
});

app.post('/make-server-6f7a992a/shipping', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const admin = await verifyAdmin(authHeader);
    
    if (!admin) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const methodData = await c.req.json();
    const methodId = `shipping:${Date.now()}`;
    
    const method = {
      id: methodId.replace('shipping:', ''),
      ...methodData
    };
    
    await kv.set(methodId, method);
    return c.json(method);
  } catch (error) {
    console.error('Error creating shipping method:', error);
    return c.json({ error: 'Błąd podczas tworzenia metody dostawy' }, 500);
  }
});

app.put('/make-server-6f7a992a/shipping/:id', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const admin = await verifyAdmin(authHeader);
    
    if (!admin) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const id = c.req.param('id');
    const updateData = await c.req.json();
    
    const existing = await kv.get(`shipping:${id}`);
    if (!existing) {
      return c.json({ error: 'Metoda dostawy nie została znaleziona' }, 404);
    }
    
    const method = {
      ...existing,
      ...updateData,
      id
    };
    
    await kv.set(`shipping:${id}`, method);
    return c.json(method);
  } catch (error) {
    console.error('Error updating shipping method:', error);
    return c.json({ error: 'Błąd podczas aktualizacji metody dostawy' }, 500);
  }
});

app.delete('/make-server-6f7a992a/shipping/:id', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const admin = await verifyAdmin(authHeader);
    
    if (!admin) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const id = c.req.param('id');
    await kv.del(`shipping:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting shipping method:', error);
    return c.json({ error: 'Błąd podczas usuwania metody dostawy' }, 500);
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
        image: 'https://images.unsplash.com/photo-1635607864915-b7c294e2f56a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b29kZW4lMjBwYWludGVkJTIwYXJ0fGVufDF8fHx8MTc1ODA1NDk2N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',

      },
      {
        id: '2',
        name: 'Deski do krojenia',
        description: 'Funkcjonalne deski kuchenne z drewna',
        image: 'https://images.unsplash.com/photo-1666013942797-9daa4b8b3b4f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b29kZW4lMjBjdXR0aW5nJTIwYm9hcmR8ZW58MXx8fHwxNzU4MDMwNjcwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',

      },
      {
        id: '3',
        name: 'Skrzynki i pudełka',
        description: 'Ozdobne skrzynki drewniane na biżuterię i pamiątki',
        image: 'https://images.unsplash.com/photo-1688975323433-48666b27afdd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b29kZW4lMjBqZXdlbHJ5JTIwYm94fGVufDF8fHx8MTc1ODA1NDk2OHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',

      },
      {
        id: '4',
        name: 'Rękodzieło artystyczne',
        description: 'Unikalne drewniane dzieła sztuki',
        image: 'https://images.unsplash.com/photo-1661873482206-4e2fa0ba455d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b29kZW4lMjBjcmFmdHN8ZW58MXx8fHwxNzU3OTQwMDM5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',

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
      await kv.set(`category:${category.id}`, category);
    }
    
    for (const product of sampleProducts) {
      await kv.set(`product:${product.id}`, product);
    }
    
    for (const method of sampleShipping) {
      await kv.set(`shipping:${method.id}`, method);
    }
    
    return c.json({ success: true, message: 'Store initialized with sample data' });
  } catch (error) {
    console.error('Error initializing store:', error);
    return c.json({ error: 'Błąd podczas inicializacji sklepu' }, 500);
  }
});

// Get list of admin emails
app.get('/make-server-6f7a992a/admin/admins', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const admin = await verifyAdmin(authHeader);
    
    if (!admin) {
      return c.json({ error: 'Brak uprawnień administratora' }, 403);
    }
    
    let adminEmails = await kv.get('admin_emails');
    const oldAdminEmail = await kv.get('admin_email');
    
    console.log('Debug - Current admin_emails:', adminEmails);
    console.log('Debug - Old admin_email:', oldAdminEmail);
    
    if (!adminEmails) {
      // Fallback for backward compatibility
      const singleAdminEmail = await kv.get('admin_email');
      if (singleAdminEmail) {
        adminEmails = [singleAdminEmail];
        await kv.set('admin_emails', adminEmails);
        await kv.delete('admin_email');
      } else {
        const envAdminEmail = Deno.env.get('ADMIN_EMAIL') || 'admin@example.com';
        adminEmails = [envAdminEmail];
      }
    }
    
    return c.json({ 
      adminEmails,
      debug: {
        oldAdminEmail,
        currentAdminEmails: adminEmails
      }
    });
  } catch (error) {
    console.error('Get admins error:', error);
    return c.json({ error: 'Błąd serwera' }, 500);
  }
});

// Add new admin
app.post('/make-server-6f7a992a/admin/add-admin', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const admin = await verifyAdmin(authHeader);
    
    if (!admin) {
      return c.json({ error: 'Brak uprawnień administratora' }, 403);
    }
    
    const { email, password } = await c.req.json();
    
    if (!email || !password) {
      return c.json({ error: 'Email i hasło są wymagane' }, 400);
    }
    
    // Create new admin user in Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true
    });
    
    if (error) {
      console.error('Create admin error:', error);
      return c.json({ error: `Błąd podczas tworzenia administratora: ${error.message}` }, 400);
    }
    
    // Add to admin emails list
    let adminEmails = await kv.get('admin_emails');
    console.log('Add admin - Before adding, adminEmails:', adminEmails);
    
    if (!adminEmails) {
      adminEmails = [];
    }
    
    if (!adminEmails.includes(email)) {
      adminEmails.push(email);
      console.log('Add admin - After adding, adminEmails:', adminEmails);
      await kv.set('admin_emails', adminEmails);
      console.log('Add admin - Saved to KV store');
    } else {
      console.log('Add admin - Email already exists in list');
    }
    
    return c.json({ 
      success: true, 
      message: 'Administrator został dodany pomyślnie',
      adminEmail: email
    });
  } catch (error) {
    console.error('Add admin error:', error);
    return c.json({ error: 'Błąd serwera podczas dodawania administratora' }, 500);
  }
});

// Remove admin
app.delete('/make-server-6f7a992a/admin/remove-admin', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const admin = await verifyAdmin(authHeader);
    
    if (!admin) {
      return c.json({ error: 'Brak uprawnień administratora' }, 403);
    }
    
    const { email } = await c.req.json();
    
    if (!email) {
      return c.json({ error: 'Email jest wymagany' }, 400);
    }
    
    // Prevent removing yourself
    if (email === admin.user.email) {
      return c.json({ error: 'Nie możesz usunąć samego siebie' }, 400);
    }
    
    let adminEmails = await kv.get('admin_emails');
    if (!adminEmails) {
      return c.json({ error: 'Brak listy administratorów' }, 404);
    }
    
    // Prevent removing the last admin
    if (adminEmails.length <= 1) {
      return c.json({ error: 'Nie można usunąć ostatniego administratora' }, 400);
    }
    
    // Remove from admin emails list
    adminEmails = adminEmails.filter(adminEmail => adminEmail !== email);
    await kv.set('admin_emails', adminEmails);
    
    // Note: We don't delete the user from Supabase Auth, just remove admin privileges
    
    return c.json({ 
      success: true, 
      message: 'Uprawnienia administratora zostały odebrane',
      removedEmail: email
    });
  } catch (error) {
    console.error('Remove admin error:', error);
    return c.json({ error: 'Błąd serwera podczas usuwania administratora' }, 500);
  }
});

// Debug endpoint to check KV state
app.get('/make-server-6f7a992a/debug/kv', async (c) => {
  try {
    const adminEmails = await kv.get('admin_emails');
    const oldAdminEmail = await kv.get('admin_email');
    
    return c.json({
      admin_emails: adminEmails,
      admin_email: oldAdminEmail,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Debug KV error:', error);
    return c.json({ error: 'Debug error' }, 500);
  }
});

// Start the server
Deno.serve(app.fetch);