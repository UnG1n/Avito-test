// Простой скрипт для проверки работоспособности API
// Запуск: node test-api.js

const API_URL = 'http://localhost:3001/api/v1';

async function testAPI() {
  console.log('🔍 Проверка работоспособности API...\n');

  try {
    // Тест 1: Получение списка объявлений
    console.log('1. Тест: Получение списка объявлений');
    const adsResponse = await fetch(`${API_URL}/ads?limit=5`);
    if (!adsResponse.ok) throw new Error(`HTTP ${adsResponse.status}`);
    const adsData = await adsResponse.json();
    console.log(`   ✅ Успешно получено ${adsData.ads?.length || 0} объявлений`);
    console.log(`   📄 Всего объявлений: ${adsData.pagination?.totalItems || 0}\n`);

    // Тест 2: Получение одного объявления
    if (adsData.ads && adsData.ads.length > 0) {
      const firstAdId = adsData.ads[0].id;
      console.log(`2. Тест: Получение объявления #${firstAdId}`);
      const adResponse = await fetch(`${API_URL}/ads/${firstAdId}`);
      if (!adResponse.ok) throw new Error(`HTTP ${adResponse.status}`);
      const adData = await adResponse.json();
      console.log(`   ✅ Объявление получено: "${adData.title}"`);
      console.log(`   📊 Статус: ${adData.status}\n`);

      // Тест 3: Статистика
      console.log('3. Тест: Получение статистики');
      const statsResponse = await fetch(`${API_URL}/stats/summary?period=week`);
      if (!statsResponse.ok) throw new Error(`HTTP ${statsResponse.status}`);
      const statsData = await statsResponse.json();
      console.log(`   ✅ Статистика получена`);
      console.log(`   📈 Всего проверено: ${statsData.totalReviewed || 0}`);
      console.log(`   ✅ Одобрено: ${(statsData.approvedPercentage || 0).toFixed(1)}%`);
      console.log(`   ❌ Отклонено: ${(statsData.rejectedPercentage || 0).toFixed(1)}%\n`);

      // Тест 4: Графики
      console.log('4. Тест: Получение графиков');
      const activityResponse = await fetch(`${API_URL}/stats/chart/activity?period=week`);
      const decisionsResponse = await fetch(`${API_URL}/stats/chart/decisions?period=week`);
      const categoriesResponse = await fetch(`${API_URL}/stats/chart/categories?period=week`);
      
      if (activityResponse.ok && decisionsResponse.ok && categoriesResponse.ok) {
        console.log('   ✅ Все графики доступны\n');
      } else {
        throw new Error('Ошибка получения графиков');
      }
    }

    console.log('✅ Все тесты пройдены успешно!');
    console.log('\n📝 Следующие шаги:');
    console.log('   1. Убедитесь, что клиент запущен (npm run dev в папке client)');
    console.log('   2. Откройте браузер и перейдите на http://localhost:5173');
    console.log('   3. Проверьте функциональность согласно CHECKLIST.md');

  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    console.log('\n💡 Убедитесь, что:');
    console.log('   1. Сервер запущен (npm start в папке tech-int3-server)');
    console.log('   2. Сервер доступен на http://localhost:3001');
    process.exit(1);
  }
}

testAPI();

