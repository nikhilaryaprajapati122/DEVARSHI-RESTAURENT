/* DEVARSHI — menu, offers, coupons, stories, trivia (sample data — edit freely) */
window.AU_DATA = (function () {
  var CATS = ['Starters', 'Mains', 'Biryani & Breads', 'Desserts', 'Beverages', "Chef's Tasting"];
  // [id, category, emoji, name, description, price, veg(1/0), spice(0-3), prep minutes, kcal, offer %, allergens]
  var R = [
    [1, 0, '🧀', 'Paneer Tikka Royale', 'Cottage cheese marinated in hung curd and saffron, charred in the tandoor.', 780, 1, 2, 18, 420, 0, 'Milk'],
    [2, 0, '🥬', 'Hara Bhara Kebab', 'Spinach, peas and cashew patties with mint chutney.', 650, 1, 1, 15, 310, 10, 'Nuts'],
    [3, 0, '🥙', 'Dahi Ke Sholey', 'Hung-curd and cashew kebabs, saffron glaze, tandoor-finished.', 720, 1, 1, 18, 380, 0, 'Milk, Nuts'],
    [4, 0, '🥦', 'Tandoori Malai Broccoli', 'Broccoli florets in cardamom cream, lightly charred.', 760, 1, 1, 16, 290, 0, 'Milk'],
    [5, 0, '🍄', 'Truffle Mushroom Arancini', 'Crisp risotto spheres with a molten truffle centre.', 820, 1, 0, 16, 480, 0, 'Gluten, Milk'],
    [6, 1, '🍲', 'Dal Makhani Royale', 'Black lentils simmered for 24 hours with butter and cream.', 720, 1, 1, 12, 380, 15, 'Milk'],
    [7, 1, '🍛', 'Paneer Butter Masala', 'Soft paneer in a velvet tomato-butter gravy.', 890, 1, 1, 18, 560, 0, 'Milk, Nuts'],
    [8, 1, '🥔', 'Kashmiri Dum Aloo', 'Baby potatoes slow-cooked in a fennel and ginger gravy.', 780, 1, 2, 22, 430, 0, ''],
    [9, 1, '🥘', 'Paneer Lababdar', 'Paneer in a rich onion-tomato gravy, finished with fenugreek.', 890, 1, 1, 18, 540, 0, 'Milk, Nuts'],
    [10, 1, '🍢', 'Malai Kofta', 'Paneer and cashew dumplings in a saffron cream sauce.', 840, 1, 0, 22, 610, 0, 'Milk, Nuts'],
    [11, 1, '🍚', 'Wild Mushroom Risotto', 'Arborio rice, porcini, parmesan-style cheese and truffle oil.', 1250, 1, 0, 24, 560, 0, 'Milk'],
    [12, 2, '🥗', 'Subz Dum Biryani', 'Garden vegetables, saffron rice, boondi raita — sealed on dum.', 950, 1, 2, 30, 610, 10, 'Milk'],
    [13, 2, '🍚', 'Kesar Pulao', 'Aged basmati, saffron, whole spices and fried nuts.', 620, 1, 0, 20, 470, 0, 'Nuts'],
    [14, 2, '🫓', 'Butter Naan', 'Tandoor-baked, brushed with white butter.', 160, 1, 0, 8, 260, 0, 'Gluten, Milk'],
    [15, 2, '🧄', 'Garlic Naan', 'Roasted garlic and coriander. (Jain version on request.)', 190, 1, 0, 8, 280, 0, 'Gluten, Milk'],
    [16, 2, '🍞', 'Truffle Kulcha', 'Stuffed kulcha with truffle paneer.', 340, 1, 0, 10, 340, 0, 'Gluten, Milk'],
    [17, 3, '🍮', 'Saffron Rasmalai', 'Soft chenna discs in chilled saffron-pistachio milk.', 520, 1, 0, 12, 330, 10, 'Milk, Nuts'],
    [18, 3, '🍫', 'Eggless Chocolate Lava Cake', 'Warm dark-chocolate centre with vanilla bean ice cream.', 640, 1, 0, 14, 520, 0, 'Gluten, Milk'],
    [19, 3, '🍡', 'Gulab Jamun with Rabri', 'Hot khoya dumplings with thickened sweet milk.', 480, 1, 0, 10, 430, 20, 'Milk, Gluten'],
    [20, 3, '🥭', 'Mango Panna Cotta', 'Alphonso mango, vanilla cream (agar-set, gelatin-free) and passion-fruit gel.', 590, 1, 0, 8, 360, 0, 'Milk'],
    [21, 4, '☕', 'Masala Chai Royale', 'Assam leaf, fresh spices and slow-simmered milk.', 280, 1, 0, 5, 140, 0, 'Milk'],
    [22, 4, '🍹', 'Virgin Mojito', 'Fresh mint, lime, soda and crushed ice.', 380, 1, 0, 5, 90, 25, ''],
    [23, 4, '🥭', 'Mango Lassi', 'Thick chilled yoghurt and Alphonso mango.', 340, 1, 0, 5, 240, 0, 'Milk'],
    [24, 4, '🍋', 'Fresh Lime Soda', 'Sweet, salted or mixed.', 260, 1, 0, 4, 70, 25, ''],
    [25, 4, '🧋', 'Cold Coffee Frappé', 'Single-origin cold brew blended with ice cream.', 360, 1, 0, 6, 310, 0, 'Milk'],
    [26, 5, '👨‍🍳', 'Chef\'s 5-Course Veg Tasting', 'Five chef-curated vegetarian courses with an amuse-bouche and petit fours.', 3800, 1, 1, 75, 1150, 0, 'Gluten, Milk, Nuts'],
    [27, 5, '🪔', 'Gurukul Sattvic Thali', 'A simple, pure thali inspired by Gurukul kitchens: dal, seasonal sabzi, roti, rice, raita and kheer.', 1450, 1, 0, 35, 820, 0, 'Gluten, Milk']
  ];
  var MENU = R.map(function (r) { return { id: r[0], cat: r[1], e: r[2], n: r[3], d: r[4], p: r[5], v: r[6], sp: r[7], t: r[8], k: r[9], off: r[10], al: r[11] }; });
  var STORY = {
    6: 'Dal Makhani begins the previous afternoon. It simmers for 24 hours on a low flame — the reason it tastes so deep.',
    12: 'Dum means sealed. The pot is closed with dough so the steam carries every aroma into the rice.',
    17: 'Each rasmalai disc is hand-pressed from fresh chenna, then rested in chilled saffron milk.',
    26: 'The tasting menu changes with the season. Every course is plated to tell one part of a story.',
    27: 'A Gurukul meal is simple and balanced: nothing excessive, everything fresh. This thali honours that idea.',
    3: 'Our tandoor runs near 400°C, so kebabs char in minutes and stay soft inside.'
  };
  var CSTORY = ['Starters wake up the palate — the tandoor is fired well before service begins.', 'Slow gravies rest so the spices have time to marry.', 'Breads are rolled to order and slapped onto the tandoor wall.', 'Desserts are set in small batches each morning by the pastry team.', 'Our drinks use fresh-pressed juice and hand-cut ice.', 'Five courses, one story — plated at the pass by the head chef.'];
  var OFFERS = [
    { t: 'Sweet Hour — up to 20% off desserts', d: 'Applied automatically on selected desserts today.', code: '', g: 'linear-gradient(135deg,#7a1f2b,#c0504d)' },
    { t: 'DEV10 — 10% off your bill', d: 'Max saving ₹500. Apply at the bill.', code: 'DEV10', g: 'linear-gradient(135deg,#8a6d1d,#d4af37)' },
    { t: 'WELCOME15 — 15% off first visit', d: 'On bills of ₹2,000 or more. Max ₹800.', code: 'WELCOME15', g: 'linear-gradient(135deg,#1d4e5f,#2a8aa5)' }
  ];
  var TRIVIA = [['Which spice is the world’s most expensive by weight?', ['Saffron', 'Cardamom', 'Black pepper'], 0], ['What does “dum” cooking mean?', ['Deep frying', 'Slow cooking in a sealed pot', 'Cold smoking'], 1], ['Rasmalai is made from…', ['Chenna (fresh cheese)', 'Rice flour', 'Semolina'], 0], ['Which bread is traditionally baked on a tandoor wall?', ['Naan', 'Paratha', 'Puri'], 0], ['Which fruit is called the “king of fruits” in India?', ['Mango', 'Banana', 'Guava'], 0], ['Which of these is a classic pure-veg dessert of India?', ['Rasmalai', 'Tiramisu', 'Baklava'], 0]];
  return { CATS: CATS, MENU: MENU, STORY: STORY, CSTORY: CSTORY, OFFERS: OFFERS, TRIVIA: TRIVIA };
})();
