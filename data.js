/* 員工聚餐 12/08 — 菜單與座位資料（取自 1208菜單.pdf / 新版座位編號圖 / 1208點餐紀錄表.pdf，含中英雙語欄位） */
window.MENU_DATA = {
  title: '員工聚餐 12/08 點餐系統',
  titleEn: 'Lunch Out 12/08 Ordering System',
  date: '12/08',
  serviceRate: 0.10,
  langKey: 'dinnerLang_1208',

  /* 湯頭（10選1） */
  soups: [
    { id: 's01', name: '北海道昆布湯', nameEn: 'Hokkaido Kombu Broth', price: 0 },
    { id: 's02', name: '日光番茄湯', nameEn: 'Nikko Tomato Broth', price: 29 },
    { id: 's03', name: '清香牛骨湯', nameEn: 'Clear Beef Bone Broth', price: 49, desc: '附牛骨料碟', descEn: 'w/ Beef Bone Seasoning Dish' },
    { id: 's04', name: '關東風壽喜燒湯', nameEn: 'Kanto-Style Sukiyaki Broth', price: 49 },
    { id: 's05', name: '元氣御膳湯', nameEn: 'Herbal Imperial Broth', price: 79, desc: '附御膳料碟', descEn: 'w/ Herbal Seasoning Dish' },
    { id: 's06', name: '札幌起司牛奶湯', nameEn: 'Sapporo Cheese & Milk Broth', price: 79, desc: '附牛奶小熊', descEn: 'w/ Milk Bear' },
    { id: 's07', name: '川味麻辣湯', nameEn: 'Sichuan Spicy Mala Broth', price: 79, desc: '附麻辣小熊', descEn: 'w/ Spicy Bear' },
    { id: 's08', name: '元氣鮮菇湯(素)', nameEn: 'Fresh Mushroom Broth (Vegetarian)', price: 79, desc: '附鮮菇菜盤', descEn: 'w/ Fresh Mushroom Platter' },
    { id: 's09', name: '新味噌鮮蠔湯', nameEn: 'Miso & Fresh Oyster Broth', price: 99, desc: '附鮮蠔蛤蜊拼盤+日本刨片柴魚', descEn: 'w/ Oyster & Clam Platter + Japanese Bonito Flakes' },
    { id: 's10', name: '胡椒雞白湯', nameEn: 'Pepper Chicken Paitan Broth', price: 99, desc: '附胡椒料碟', descEn: 'w/ Pepper Seasoning Dish' }
  ],

  /* 主餐分類 */
  mainCategories: [
    { id: 'duo', name: '雙人主餐', nameEn: 'Two-Person Sets' },
    { id: 'single', name: '個人主餐（肉品／海鮮）', nameEn: 'Individual Mains (Meat / Seafood)' }
  ],

  /* 主餐（category: duo = 雙人主餐, single = 個人主餐） */
  mains: [
    { id: 'm01', category: 'duo', name: '雙人海陸瀑布聚+雪花牛', nameEn: 'Surf & Turf Waterfall Set for 2 + Marbled Beef', price: 1398, desc: '特選海鮮+雪花牛300g', descEn: 'Assorted Seafood + Marbled Beef 300g' },
    { id: 'm02', category: 'duo', name: '雙人海陸瀑布聚+雪花豬', nameEn: 'Surf & Turf Waterfall Set for 2 + Marbled Pork', price: 1298, desc: '特選海鮮+雪花豬300g', descEn: 'Assorted Seafood + Marbled Pork 300g' },
    { id: 'm03', category: 'duo', name: '頂級雙人海陸瀑布聚', nameEn: 'Supreme Surf & Turf Waterfall Set for 2', price: 1698, desc: '特選海鮮+安格斯霜降牛300g', descEn: 'Assorted Seafood + Angus Prime Marbled Beef 300g' },
    { id: 'm04', category: 'duo', name: '霸王草蝦雙人海陸特盛+雪花豬', nameEn: 'King Tiger Prawn Surf & Turf for 2 + Marbled Pork', price: 1498, desc: '特選海鮮(大草蝦+鮑魚+時令鮮魚+蛤蠣)+雪花豬170g', descEn: 'Seafood (King Tiger Prawn, Abalone, Seasonal Fish, Clams) + Marbled Pork 170g' },
    { id: 'm05', category: 'duo', name: '霸王草蝦雙人海陸特盛+板腱牛', nameEn: 'King Tiger Prawn Surf & Turf for 2 + Flat Iron Beef', price: 1598, desc: '特選海鮮(大草蝦+鮑魚+時令鮮魚+蛤蠣)+霜降牛70g', descEn: 'Seafood (King Tiger Prawn, Abalone, Seasonal Fish, Clams) + Prime Beef 70g' },
    { id: 'm06', category: 'duo', name: '旬鮮全魚雙人海陸特盛+雪花豬', nameEn: 'Seasonal Whole Fish Surf & Turf for 2 + Marbled Pork', price: 1398, desc: '特選海鮮(鮑魚+時令鮮魚+蛤蠣)+雪花豬170g', descEn: 'Seafood (Abalone, Seasonal Fish, Clams) + Marbled Pork 170g' },
    { id: 'm07', category: 'duo', name: '旬鮮全魚雙人海陸特盛+板腱牛', nameEn: 'Seasonal Whole Fish Surf & Turf for 2 + Flat Iron Beef', price: 1498, desc: '特選海鮮(鮑魚+時令鮮魚+蛤蠣)+霜降牛170g', descEn: 'Seafood (Abalone, Seasonal Fish, Clams) + Prime Beef 170g' },
    { id: 'm08', category: 'duo', name: '究及日本國產牛雙人特盛', nameEn: 'Japanese Domestic Beef & Pork Deluxe Set for 2', price: 1388, desc: '日本國牛140g+台灣黑豬肉170g', descEn: 'Japanese Domestic Beef 140g + Taiwanese Black Pork 170g' },
    { id: 'm09', category: 'duo', name: '雙人雙牛瀑布聚', nameEn: 'Double Beef Waterfall Set for 2', price: 1688, desc: '安格斯雪花牛300g+安格斯霜降牛300g', descEn: 'Angus Marbled Beef 300g + Angus Prime Beef 300g' },
    { id: 'm10', category: 'duo', name: '雙人牛豬雙拼瀑布聚', nameEn: 'Beef & Pork Combo Waterfall Set for 2', price: 1288, desc: '安格斯雪花牛300g+雪花豬肉300g', descEn: 'Angus Marbled Beef 300g + Marbled Pork 300g' },
    { id: 'm11', category: 'duo', name: '雙人全牛瀑布', nameEn: 'All-Beef Waterfall Set for 2', price: 1388, desc: '安格斯雪花牛600g', descEn: 'Angus Marbled Beef 600g' },
    { id: 'm12', category: 'duo', name: '雙人全豬瀑布', nameEn: 'All-Pork Waterfall Set for 2', price: 1188, desc: '雪花豬肉600g', descEn: 'Marbled Pork 600g' },

    { id: 'm13', category: 'single', name: '安格斯雪花牛(一般量170g)', nameEn: 'Angus Marbled Beef (Regular 170g)', price: 468, desc: '一般量 170g', descEn: 'Regular 170g' },
    { id: 'm14', category: 'single', name: '安格斯雪花牛(增量250g)', nameEn: 'Angus Marbled Beef (Large 250g)', price: 568, desc: '增量 250g', descEn: 'Large 250g' },
    { id: 'm15', category: 'single', name: '安格斯霜降牛(一般量170g)', nameEn: 'Angus Prime Marbled Beef (Regular 170g)', price: 528, desc: '一般量 170g', descEn: 'Regular 170g' },
    { id: 'm16', category: 'single', name: '安格斯霜降牛(增量250g)', nameEn: 'Angus Prime Marbled Beef (Large 250g)', price: 628, desc: '增量 250g', descEn: 'Large 250g' },
    { id: 'm17', category: 'single', name: '雪花豬肉(一般量170g)', nameEn: 'Marbled Pork (Regular 170g)', price: 398, desc: '一般量 170g', descEn: 'Regular 170g' },
    { id: 'm18', category: 'single', name: '雪花豬肉(增量250g)', nameEn: 'Marbled Pork (Large 250g)', price: 498, desc: '增量 250g', descEn: 'Large 250g' },
    { id: 'm19', category: 'single', name: '國產梅花豬(一般量170g)', nameEn: 'Domestic Pork Shoulder (Regular 170g)', price: 468, desc: '一般量 170g', descEn: 'Regular 170g' },
    { id: 'm20', category: 'single', name: '國產梅花豬(增量250g)', nameEn: 'Domestic Pork Shoulder (Large 250g)', price: 568, desc: '增量 250g', descEn: 'Large 250g' },
    { id: 'm21', category: 'single', name: '日本國產牛霜降', nameEn: 'Japanese Domestic Prime Beef', price: 888, desc: '140g', descEn: '140g' },
    { id: 'm22', category: 'single', name: '日本國產牛雪花', nameEn: 'Japanese Domestic Marbled Beef', price: 788, desc: '140g', descEn: '140g' },
    { id: 'm23', category: 'single', name: '安格斯穀飼嫩肩牛', nameEn: 'Grain-Fed Angus Chuck Tender Beef', price: 638, desc: '170g', descEn: '170g' },
    { id: 'm24', category: 'single', name: '嫩肩羔羊', nameEn: 'Tender Lamb Shoulder', price: 558, desc: '170g', descEn: '170g' },
    { id: 'm25', category: 'single', name: '日本國產牛雪花雙拼(豬)', nameEn: 'Japanese Beef & Marbled Pork Combo', price: 599, desc: '日本國產牛+雪花豬肉', descEn: 'Japanese Domestic Beef + Marbled Pork' },
    { id: 'm26', category: 'single', name: '日本國產牛雪花雙拼(牛)', nameEn: 'Japanese & Angus Marbled Beef Combo', price: 599, desc: '日本國產牛+安格斯雪花牛 180g', descEn: 'Japanese Domestic Beef + Angus Marbled Beef 180g' },
    { id: 'm27', category: 'single', name: '鮮切國產雞菲力', nameEn: 'Fresh-Cut Domestic Chicken Fillet', price: 468, desc: '220g', descEn: '220g' },
    { id: 'm28', category: 'single', name: '牛豬雙拼', nameEn: 'Beef & Pork Combo', price: 458, desc: '安格斯霜降牛85g+雪花豬85g', descEn: 'Angus Prime Beef 85g + Marbled Pork 85g' },
    { id: 'm29', category: 'single', name: '鮮嫩雞腿蛤蜊雙拼', nameEn: 'Tender Chicken Thigh & Clams Combo', price: 468, desc: '雞腿肉+蛤蜊', descEn: 'Chicken Thigh + Clams' },
    { id: 'm30', category: 'single', name: '個人海鮮總匯', nameEn: 'Individual Seafood Platter', price: 688, desc: '草蝦+鮮蝦+扇貝+淡菜+干貝+鮑魚+蛤蜊+三種時令魚片', descEn: 'Tiger Prawn, Shrimp, Scallops, Mussels, Abalone, Clams & 3 Seasonal Fish Fillets' },
    { id: 'm31', category: 'single', name: '魚片鮮蝦拼盤', nameEn: 'Fish Fillet & Shrimp Platter', price: 468, desc: '時令魚片+鮮蝦', descEn: 'Seasonal Fish Fillets + Shrimp' },
    { id: 'm32', category: 'single', name: '鮮蝦蛤蜊拼盤', nameEn: 'Shrimp & Clams Platter', price: 498, desc: '草蝦+鮮蝦+蛤蜊', descEn: 'Tiger Prawn + Shrimp + Clams' },
    { id: 'm33', category: 'single', name: '龍蝦海宴盛合', nameEn: 'Lobster Seafood Feast', price: 868, desc: '青殼龍蝦+鮭魚+鯛魚+干貝+蛤蜊+鮑魚', descEn: 'Green Lobster, Salmon, Sea Bream, Scallops, Clams & Abalone' },
    { id: 'm34', category: 'single', name: '特盛魚片拼盤', nameEn: 'Deluxe Fish Fillet Platter', price: 448, desc: '四種時令魚片', descEn: '4 Seasonal Fish Fillets' },
    { id: 'm35', category: 'single', name: '野菜放題(每人低消)', nameEn: 'All-You-Can-Eat Veggie Bar (Min. Spend)', price: 328, desc: '20種野菜自助吧、副食、甜點、飲料', descEn: '20+ Veggies, Sides, Desserts & Drinks Buffet' }
  ],

  /* 加購商品（菜單「單點」區） */
  addons: [
    { id: 'a01', name: '鮮雞蛋', nameEn: 'Fresh Egg', price: 20 },
    { id: 'a02', name: '雪花豬肉', nameEn: 'Marbled Pork', price: 128, desc: '100g', descEn: '100g' },
    { id: 'a03', name: '安格斯雪花牛', nameEn: 'Angus Marbled Beef', price: 138, desc: '100g', descEn: '100g' },
    { id: 'a04', name: '安格斯霜降牛', nameEn: 'Angus Prime Marbled Beef', price: 178, desc: '100g', descEn: '100g' },
    { id: 'a05', name: '國產梅花豬', nameEn: 'Domestic Pork Shoulder', price: 168, desc: '100g', descEn: '100g' },
    { id: 'a06', name: '嫩肩羔羊', nameEn: 'Tender Lamb Shoulder', price: 198, desc: '150g', descEn: '150g' },
    { id: 'a07', name: '魚片', nameEn: 'Fish Fillets', price: 128, desc: '100g', descEn: '100g' },
    { id: 'a08', name: '蛤蜊', nameEn: 'Clams', price: 148, desc: '18顆', descEn: '18 pcs' },
    { id: 'a09', name: '鮮蝦', nameEn: 'Fresh Shrimp', price: 148, desc: '8隻', descEn: '8 pcs' },
    { id: 'a10', name: '鮮魷魚片拼盤', nameEn: 'Squid & Fish Fillet Platter', price: 168, desc: '魷魚1隻+魚片80g', descEn: '1 Squid + Fish Fillets 80g' },
    { id: 'a11', name: '草蝦', nameEn: 'Tiger Prawns', price: 208, desc: '4隻', descEn: '4 pcs' },
    { id: 'a12', name: '北海道干貝', nameEn: 'Hokkaido Scallops', price: 208, desc: '4顆', descEn: '4 pcs' },
    { id: 'a13', name: '廣島牡蠣', nameEn: 'Hiroshima Oysters', price: 129, desc: '3顆', descEn: '3 pcs' },
    { id: 'a14', name: '雙倍增量船凍小卷', nameEn: 'Double Frozen-at-Sea Baby Squid', price: 169, desc: '6隻', descEn: '6 pcs' },
    { id: 'a15', name: '特盛爆鮮蛤蜊', nameEn: 'Jumbo Fresh Clams', price: 169, desc: '30顆', descEn: '30 pcs' },
    { id: 'a16', name: '滿足蝦蝦自由', nameEn: "Shrimp Lover's Platter", price: 169, desc: '20隻鮮蝦', descEn: '20 Shrimp' },
    { id: 'a17', name: '草蝦海鮮盛合', nameEn: 'Tiger Prawn Seafood Assortment', price: 199 },
    { id: 'a18', name: '鮮蠔海鮮盛合', nameEn: 'Fresh Oyster Seafood Assortment', price: 199 },
    { id: 'a19', name: 'SAPPORO生啤酒', nameEn: 'Sapporo Draft Beer', price: 58 },
    { id: 'a20', name: 'SOUR3沙瓦(梅子風味)', nameEn: 'SOUR3 Sour Cocktail (Plum)', price: 68 },
    { id: 'a21', name: 'SOUR3沙瓦(水蜜桃風味)', nameEn: 'SOUR3 Sour Cocktail (Peach)', price: 68 },
    { id: 'a22', name: '昆布梅酒(1杯)', nameEn: 'Kombu Plum Wine (Glass)', price: 188 },
    { id: 'a23', name: '昆布梅酒(1瓶)', nameEn: 'Kombu Plum Wine (Bottle)', price: 1468 }
  ],

  /* 菜單備註（中文與英文） */
  notes: [
    '每人低消野菜放題328元',
    '小朋友消費方式：120~140cm酌收218元+10%服務費；身高未滿120cm，不收費',
    '消費套餐，即可享用20種野菜自助吧、副食、甜點、飲料!!',
    '用餐100分鐘，剩餘餐點不提供打包外帶服務，請珍惜食物酌量取用!!',
    '菜單價位依當季現場為主，僅供參考!!!',
    '以上金額另收10%服務費'
  ],

  notesEn: [
    'Minimum spend: NT$328 per person (All-You-Can-Eat Veggie Bar).',
    'Children: 120–140 cm NT$218 + 10% service charge; under 120 cm free.',
    'All set meals include 20+ veggie buffet, side dishes, desserts, and drinks.',
    'Dining time limit: 100 minutes. Leftovers are not for takeout—please take only what you can finish.',
    'Prices are subject to seasonal availability at the restaurant and are for reference only.',
    'All prices are subject to an additional 10% service charge.'
  ],

  /*
   * 座位圖（新版 1208 座位編號圖，共 12 桌／34 席，編號 1~34）
   * 座標單位：x = 座位格欄數（0~4，共 5 欄寬），y = 座位格列數（每格 1 列）。
   * tables[].label: 桌號標籤位置 {x,y,w}；tables[].seats: 座位格 {id,x,y}。
   */
  seats: {
    cols: 5,
    rows: 22.3,
    offsetY: 0.6,
    tables: [
      { name: '36桌', nameEn: 'Table 36', label: { x: 0, y: -0.55, w: 2 }, seats: [
        { id: '25', x: 0, y: 0 }, { id: '26', x: 1, y: 0 },
        { id: '23', x: 0, y: 1 }, { id: '24', x: 1, y: 1 } ] },
      { name: '37桌', nameEn: 'Table 37', label: { x: 4, y: -0.55, w: 1 }, seats: [
        { id: '27', x: 4, y: 0 }, { id: '28', x: 4, y: 1 } ] },
      { name: '351桌', nameEn: 'Table 351', label: { x: 0, y: 3.65, w: 2 }, seats: [
        { id: '21', x: 0, y: 2.65 }, { id: '22', x: 1, y: 2.65 } ] },
      { name: '371桌', nameEn: 'Table 371', label: { x: 4, y: 4.4, w: 1 }, seats: [
        { id: '29', x: 4, y: 4.95 }, { id: '30', x: 4, y: 5.95 } ] },
      { name: '35桌', nameEn: 'Table 35', label: { x: 0, y: 5.4, w: 2 }, seats: [
        { id: '19', x: 0, y: 5.95 }, { id: '20', x: 1, y: 5.95 },
        { id: '17', x: 0, y: 6.95 }, { id: '18', x: 1, y: 6.95 } ] },
      { name: '341桌', nameEn: 'Table 341', label: { x: 0, y: 8.7, w: 2 }, seats: [
        { id: '15', x: 0, y: 9.25 }, { id: '16', x: 1, y: 9.25 },
        { id: '13', x: 0, y: 10.25 }, { id: '14', x: 1, y: 10.25 } ] },
      { name: '38桌', nameEn: 'Table 38', label: { x: 4, y: 8.7, w: 1 }, seats: [
        { id: '31', x: 4, y: 9.25 }, { id: '32', x: 4, y: 10.25 } ] },
      { name: '34桌', nameEn: 'Table 34', label: { x: 0, y: 12.35, w: 2 }, seats: [
        { id: '11', x: 0, y: 12.9 }, { id: '12', x: 1, y: 12.9 } ] },
      { name: '381桌', nameEn: 'Table 381', label: { x: 4, y: 13.35, w: 1 }, seats: [
        { id: '33', x: 4, y: 13.9 }, { id: '34', x: 4, y: 14.9 } ] },
      { name: '33桌', nameEn: 'Table 33', label: { x: 0, y: 16.9, w: 2 }, seats: [
        { id: '9', x: 0, y: 15.9 }, { id: '10', x: 1, y: 15.9 } ] },
      { name: '32桌', nameEn: 'Table 32', label: { x: 0, y: 19.7, w: 2 }, seats: [
        { id: '6', x: 0, y: 20.25 }, { id: '8', x: 1, y: 20.25 },
        { id: '5', x: 0, y: 21.25 }, { id: '7', x: 1, y: 21.25 } ] },
      { name: '31桌', nameEn: 'Table 31', label: { x: 3, y: 19.7, w: 2 }, seats: [
        { id: '3', x: 3, y: 20.25 }, { id: '1', x: 4, y: 20.25 },
        { id: '4', x: 3, y: 21.25 }, { id: '2', x: 4, y: 21.25 } ] }
    ],
    walls: [
      { label: '牆壁', labelEn: 'Wall', x: 0, y: 17.6, w: 3, h: 1.35 }
    ],
    highlight: [],
    list: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17',
           '18', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30', '31', '32', '33', '34']
  },

  /* 點餐紀錄表（1208點餐紀錄表.pdf）版面 */
  recordSheet: {
    heading: '請依照座位圖上的座位號碼填入您要的餐點，我們會依序號安排貴賓位置及餐點位置',
    columns: ['序號', '姓名', '湯頭', '主餐', '加購商品'],
    rows: 34
  }
};

/* 依座位編號查中文桌號 */
window.MENU_DATA.tableOfSeat = function (seatId) {
  var t = window.MENU_DATA.seats.tables;
  for (var i = 0; i < t.length; i++) {
    for (var j = 0; j < t[i].seats.length; j++) {
      if (t[i].seats[j].id === String(seatId)) return t[i].name;
    }
  }
  return '';
};

/* 依座位編號查英文桌號 */
window.MENU_DATA.tableOfSeatEn = function (seatId) {
  var t = window.MENU_DATA.seats.tables;
  for (var i = 0; i < t.length; i++) {
    for (var j = 0; j < t[i].seats.length; j++) {
      if (t[i].seats[j].id === String(seatId)) return t[i].nameEn || '';
    }
  }
  return '';
};
