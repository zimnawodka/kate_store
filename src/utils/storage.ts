import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './supabase/info';

const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
);

const BUCKET_NAME = 'shop-images';

const checkBucketExists = async (): Promise<boolean> => {
  try {
    // Sprawdź czy bucket istnieje
    const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();
    
    if (bucketsError) {
      console.error('Błąd podczas sprawdzania buckets:', bucketsError);
      console.log('Dostępne buckets mogą wymagać ręcznego utworzenia w panelu Supabase');
      return false;
    }

    console.log('Dostępne buckets:', buckets?.map(b => b.name));
    
    const bucketExists = buckets?.find(bucket => bucket.name === BUCKET_NAME);
    
    if (bucketExists) {
      console.log(`Bucket ${BUCKET_NAME} istnieje`);
      return true;
    }

    console.warn(`Bucket ${BUCKET_NAME} nie istnieje. Utwórz go ręcznie w panelu Supabase Storage.`);
    console.log('Instrukcje:');
    console.log('1. Idź do https://supabase.com/dashboard/project/' + projectId + '/storage/buckets');
    console.log('2. Kliknij "New bucket"');
    console.log('3. Nazwa: shop-images');
    console.log('4. Zaznacz "Public bucket"');
    console.log('5. Kliknij "Save"');
    
    return false;
  } catch (error) {
    console.error('Błąd podczas sprawdzania bucket:', error);
    return false;
  }
};

export const uploadImage = async (file: File, folder: string = 'images'): Promise<string> => {
  try {
    console.log('🚀 Rozpoczynam przesyłanie pliku:', file.name, 'rozmiar:', file.size);

    // Generuj unikalną nazwę pliku
    const fileExt = file.name.split('.').pop() || 'jpg';
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `${folder}/${fileName}`;

    console.log('📁 Przesyłam plik do ścieżki:', filePath);
    console.log('🪣 Używam bucket:', BUCKET_NAME);

    // Spróbuj bezpośrednio przesłać plik
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error('❌ Błąd przesyłania do Supabase:', error);
      console.log('🔍 Szczegóły błędu:', {
        message: error.message,
        statusCode: error.statusCode,
        error: error.error
      });
      
      // Sprawdź czy to problem z bucket
      if (error.message.includes('Bucket not found') || error.message.includes('bucket')) {
        console.log('🪣 Problem z bucket - sprawdzam dostępne buckets...');
        await checkBucketExists();
      }
      
      // Sprawdź czy to problem z uprawnieniami
      if (error.message.includes('permission') || error.message.includes('policy') || error.statusCode === 403) {
        console.log('🔒 Problem z uprawnieniami - sprawdź RLS policies dla Storage');
        console.log('💡 Rozwiązanie:');
        console.log('1. Idź do https://supabase.com/dashboard/project/' + projectId + '/storage/policies');
        console.log('2. Dla bucket "shop-images" dodaj policy:');
        console.log('   - Operation: INSERT, SELECT');
        console.log('   - Policy name: "Allow public access"');
        console.log('   - Policy definition: true');
        console.log('3. Lub wyłącz RLS dla bucket w zakładce Settings');
      }
      
      console.log('🔄 Używam fallback URL');
      return `https://images.unsplash.com/photo-${Date.now()}?w=400&h=400&fit=crop&auto=format`;
    }

    console.log('✅ Plik przesłany pomyślnie:', data);

    // Pobierz publiczny URL
    const { data: urlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    console.log('🔗 Publiczny URL:', urlData.publicUrl);
    return urlData.publicUrl;
  } catch (error) {
    console.error('💥 Nieoczekiwany błąd podczas przesyłania obrazu:', error);
    console.log('🔄 Używam fallback URL');
    return `https://images.unsplash.com/photo-${Date.now()}?w=400&h=400&fit=crop&auto=format`;
  }
};

// Test funkcja do sprawdzenia połączenia z Storage
export const testStorageConnection = async (): Promise<void> => {
  console.log('🧪 Testuję połączenie z Supabase Storage...');
  
  try {
    // 1. Sprawdź buckets
    const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();
    
    if (bucketsError) {
      console.error('❌ Błąd podczas pobierania buckets:', bucketsError);
      return;
    }
    
    console.log('✅ Dostępne buckets:', buckets?.map(b => ({ name: b.name, public: b.public })));
    
    const shopBucket = buckets?.find(b => b.name === BUCKET_NAME);
    if (!shopBucket) {
      console.error(`❌ Bucket "${BUCKET_NAME}" nie został znaleziony!`);
      return;
    }
    
    console.log(`✅ Bucket "${BUCKET_NAME}" istnieje, publiczny: ${shopBucket.public}`);
    
    // 2. Sprawdź czy możemy listować pliki
    const { data: files, error: filesError } = await supabase.storage
      .from(BUCKET_NAME)
      .list('images', { limit: 1 });
    
    if (filesError) {
      console.error('❌ Błąd podczas listowania plików:', filesError);
      console.log('💡 Prawdopodobnie problem z uprawnieniami RLS');
    } else {
      console.log('✅ Mogę listować pliki w bucket');
    }
    
  } catch (error) {
    console.error('💥 Błąd podczas testowania Storage:', error);
  }
};

export const deleteImage = async (url: string): Promise<void> => {
  try {
    // Sprawdź czy to URL z naszego Supabase Storage
    if (!url.includes(projectId) || url.includes('unsplash.com')) {
      console.log('URL nie z Supabase Storage, pomijam usuwanie');
      return;
    }

    // Wyciągnij ścieżkę pliku z URL
    const urlParts = url.split('/');
    const fileName = urlParts[urlParts.length - 1];
    const folder = urlParts[urlParts.length - 2];
    const filePath = `${folder}/${fileName}`;

    console.log('Usuwam plik:', filePath);

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([filePath]);

    if (error) {
      console.error('Błąd usuwania:', error);
      throw new Error(`Błąd usuwania: ${error.message}`);
    }

    console.log('Plik usunięty pomyślnie');
  } catch (error) {
    console.error('Błąd podczas usuwania obrazu:', error);
    throw error;
  }
};