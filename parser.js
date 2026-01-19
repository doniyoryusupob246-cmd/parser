// const axios = require('axios');
// const { Ad } = require('./db');

// async function parseOlx() {
//   console.log('Парсю OLX через API...');

//   const url = 'https://www.olx.uz/api/v1/offers/?category_id=1511';

//   const { data } = await axios.get(url, {
//     headers: {
//       'User-Agent':
//         'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122 Safari/537.36',
//       Accept: 'application/json',
//     },
//   });
//   const cleanDescription = (text) =>
//     text
//       ?.replace(/<br\s*\/?>/gi, '\n')
//       .replace(/\\u003C.*?\\u003E/g, '')
//       .trim() || '';

//   const getPrice = (item) => {
//     if (item?.price?.value?.display) {
//       return item.price.value.display.trim();
//     }

//     const priceParam = item?.params?.find((p) => p.key === 'price');

//     if (priceParam?.value?.label) {
//       return priceParam.value.label.trim();
//     }

//     return 'Договорная';
//   };
//   const results = data.data.map((item) => {
//     const district = item.params?.find((p) => p.key === 'district');

//     return {
//       olxId: item.id,
//       title: item.title,
//       url: item.url,
//       price: item.params?.find((p) => p.key === 'price')?.value?.label || 'Договорная',
//       description: item.description?.replace(/<br ?\/?>/g, '\n') || '',
//       city: item.location?.city?.name || '',
//       region: item.location?.region?.name || '',
//       rayon: district?.value?.label || '',
//       lat: item.map?.lat || null,
//       lon: item.map?.lon || null,
//       image: item.photos?.[0]?.link || '',
//     };
//   });

//   await Ad.deleteMany({});
//   await Ad.insertMany(results);

//   console.log('Сохранено:', results.length);
//   return results;
// }

// module.exports = { parseOlx };

const axios = require('axios');
const { Ad } = require('./db');

async function parseOlx(max = 200) {
  console.log('Парсю OLX с пагинацией...');

  const limit = 40;
  let offset = 0;
  let allResults = [];

  while (allResults.length < max) {
    const url = `https://www.olx.uz/api/v1/offers/?offset=${offset}&limit=${limit}&category_id=1511`;

    const { data } = await axios.get(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122 Safari/537.36',
        Accept: 'application/json',
      },
    });

    if (!data?.data?.length) break; // если объявлений больше нет

    const results = data.data.map((item) => {
      const district = item.params?.find((p) => p.key === 'district');

      return {
        olxId: item.id,
        title: item.title,
        url: item.url,
        price: item.params?.find((p) => p.key === 'price')?.value?.label || 'Договорная',
        description: item.description?.replace(/<br ?\/?>/g, '\n') || '',
        city: item.location?.city?.name || '',
        region: item.location?.region?.name || '',
        rayon: district?.value?.label || '',
        lat: item.map?.lat || null,
        lon: item.map?.lon || null,
        image: item.photos?.[0]?.link || '',
      };
    });

    allResults.push(...results);
    offset += limit;

    console.log(`Загружено: ${allResults.length}`);
  }

  await Ad.deleteMany({});
  await Ad.insertMany(allResults.slice(0, max));

  console.log('Всего сохранено:', allResults.length);
  return allResults;
}

module.exports = { parseOlx };
