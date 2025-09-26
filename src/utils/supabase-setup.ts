import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './supabase/info';

const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
);

export const checkSupabaseSetup = async () => {
  console.log('🔍 Sprawdzam konfigurację Supabase...');
  console.log('Project ID:', projectId);
  
  try {
    // Test połączenia
    const { data, error } = await supabase.from('_test').select('*').limit(1);
    if (error && !error.message.includes('relation "_test" does not exist')) {
      console.error('❌ Błąd połączenia z Supabase:', error);
      return false;
    }
    console.log('✅ Połączenie z Supabase działa');

    // Sprawdź Storage
    const { data: buckets, error: storageError } = await supabase.storage.listBuckets();
    
    if (storageError) {
      console.error('❌ Błąd dostępu do Storage:', storageError);
      console.log('💡 Możliwe rozwiązania:');
      console.log('1. Sprawdź czy Storage jest włączony w projekcie Supabase');
      console.log('2. Sprawdź uprawnienia RLS (Row Level Security)');
      return false;
    }

    console.log('✅ Dostęp do Storage działa');
    console.log('📦 Dostępne buckets:', buckets?.map(b => b.name) || []);

    const shopImagesBucket = buckets?.find(b => b.name === 'shop-images');
    
    if (!shopImagesBucket) {
      console.log('⚠️  Bucket "shop-images" nie istnieje');
      console.log('🛠️  Instrukcje tworzenia bucket:');
      console.log(`1. Idź do: https://supabase.com/dashboard/project/${projectId}/storage/buckets`);
      console.log('2. Kliknij "New bucket"');
      console.log('3. Nazwa: shop-images');
      console.log('4. Zaznacz "Public bucket"');
      console.log('5. Kliknij "Save"');
      return false;
    }

    console.log('✅ Bucket "shop-images" istnieje');
    
    // Test przesyłania
    const testFile = new File(['test'], 'test.txt', { type: 'text/plain' });
    const testPath = `test/${Date.now()}.txt`;
    
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('shop-images')
      .upload(testPath, testFile);

    if (uploadError) {
      console.error('❌ Błąd testowego przesyłania:', uploadError);
      console.log('💡 Sprawdź uprawnienia bucket (powinien być publiczny)');
      return false;
    }

    console.log('✅ Test przesyłania zakończony sukcesem');
    
    // Usuń testowy plik
    await supabase.storage.from('shop-images').remove([testPath]);
    
    console.log('🎉 Supabase Storage jest gotowy do użycia!');
    return true;

  } catch (error) {
    console.error('❌ Nieoczekiwany błąd:', error);
    return false;
  }
};

export const createShopImagesBucket = async () => {
  try {
    console.log('🛠️  Próbuję utworzyć bucket "shop-images"...');
    
    const { data, error } = await supabase.storage.createBucket('shop-images', {
      public: true,
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
      fileSizeLimit: 10485760 // 10MB
    });

    if (error) {
      console.error('❌ Błąd tworzenia bucket:', error);
      if (error.message.includes('already exists')) {
        console.log('✅ Bucket już istnieje');
        return true;
      }
      return false;
    }

    console.log('✅ Bucket utworzony pomyślnie:', data);
    return true;
  } catch (error) {
    console.error('❌ Nieoczekiwany błąd podczas tworzenia bucket:', error);
    return false;
  }
};

export const testDirectUpload = async () => {
  try {
    console.log('🧪 Test bezpośredniego przesyłania...');
    
    // Utwórz testowy plik
    const testContent = 'Test file for Supabase Storage';
    const testFile = new File([testContent], 'test.txt', { type: 'text/plain' });
    const testPath = `test/${Date.now()}.txt`;
    
    console.log('📤 Przesyłam testowy plik...');
    
    const { data, error } = await supabase.storage
      .from('shop-images')
      .upload(testPath, testFile);

    if (error) {
      console.error('❌ Test nie powiódł się:', error);
      console.log('🔍 Szczegóły błędu:', {
        message: error.message,
        statusCode: error.statusCode,
        error: error.error
      });
      
      if (error.message.includes('Bucket not found')) {
        console.log('🪣 Bucket "shop-images" nie istnieje lub nie jest dostępny');
        console.log('💡 Sprawdź czy bucket został utworzony w panelu Supabase');
      }
      
      if (error.message.includes('permission') || error.statusCode === 403) {
        console.log('🔒 Brak uprawnień do przesyłania plików');
        console.log('💡 Instrukcje naprawy uprawnień:');
        console.log('1. Idź do: https://supabase.com/dashboard/project/' + projectId + '/storage/policies');
        console.log('2. Kliknij "New Policy" dla bucket "shop-images"');
        console.log('3. Wybierz "For full customization"');
        console.log('4. Policy name: "Allow public uploads"');
        console.log('5. Allowed operation: INSERT');
        console.log('6. Policy definition: true');
        console.log('7. Kliknij "Review" i "Save policy"');
      }
      
      return false;
    }

    console.log('✅ Test przesyłania zakończony sukcesem!', data);
    
    // Usuń testowy plik
    await supabase.storage.from('shop-images').remove([testPath]);
    console.log('🗑️ Testowy plik usunięty');
    
    return true;
  } catch (error) {
    console.error('💥 Nieoczekiwany błąd podczas testu:', error);
    return false;
  }
};