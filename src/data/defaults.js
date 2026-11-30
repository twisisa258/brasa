/* Dados de origem (equivalente ao antigo config.js). O painel /admin guarda alterações por cima disto.
   Imagens: nome sem extensão (ex.: 'steak-wide' → /assets/steak-wide-800.avif|webp). */

export const defaultSettings = {
  name: 'Brasa & Lenha',
  /* WhatsApp que recebe pedidos e reservas: indicativo do país, sem +, espaços ou traços. Ex.: 258841234567 */
  whatsapp: '258XXXXXXXXX',
  phoneDisplay: '',
  address: '',
  social: { instagram: '', facebook: '', maps: '' },

  /* Horário por dia (0 = domingo … 6 = sábado). Lista vazia = fechado. */
  hours: {
    0: [['12:00', '22:00']],
    1: [],
    2: [['12:00', '15:00'], ['18:00', '22:00']],
    3: [['12:00', '15:00'], ['18:00', '22:00']],
    4: [['12:00', '15:00'], ['18:00', '22:00']],
    5: [['12:00', '15:00'], ['18:00', '22:00']],
    6: [['12:00', '22:00']]
  },

  orders: { acceptWhenClosed: true, leadMinutes: 30, slotMinutes: 30, maxQtyPerItem: 20, asapLabel: 'O mais cedo possível' },

  fulfilment: {
    pickup: { enabled: true, label: 'Levantamento no restaurante', minimum: 0 },
    delivery: {
      enabled: true, label: 'Entrega ao domicílio', minimum: 600, freeAbove: 2500,
      zones: [
        { id: 'a', label: 'Zona A · Centro', fee: 100 },
        { id: 'b', label: 'Zona B · Arredores', fee: 200 },
        { id: 'c', label: 'Outra zona', fee: null }   // null = o restaurante confirma o valor
      ]
    }
  },

  payments: [
    { id: 'dinheiro', label: 'Dinheiro', hint: 'Pagas na entrega ou no levantamento.', enabled: true },
    { id: 'mpesa', label: 'M-Pesa', hint: 'Combinas o pagamento no WhatsApp.', enabled: true },
    { id: 'emola', label: 'e-Mola', hint: 'Combinas o pagamento no WhatsApp.', enabled: true },
    { id: 'cartao', label: 'Cartão', hint: 'Pagas com cartão ao receber.', enabled: false }
  ],

  promos: [{ code: 'BRASA10', type: 'percent', value: 10, min: 1000, active: true }],

  reservations: { minAdvanceHours: 2, slotMinutes: 60 },

  follow: { whatsappMessage: 'Olá! Quero receber as novidades da Brasa & Lenha.' }
};

/* Categorias do cardápio. area: 'comidas' | 'vinhos' */
export const defaultCategories = [
  { id: 'principal', label: 'Da brasa', area: 'comidas' },
  { id: 'vegetariano', label: 'Vegetariano', area: 'comidas' },
  { id: 'entrada', label: 'Entradas', area: 'comidas' },
  { id: 'sobremesa', label: 'Sobremesas', area: 'comidas' },
  { id: 'tinto', label: 'Tintos', area: 'vinhos' },
  { id: 'branco', label: 'Brancos', area: 'vinhos' },
  { id: 'rose', label: 'Rosés', area: 'vinhos' },
  { id: 'espumante', label: 'Espumantes', area: 'vinhos' }
];

/* Pratos e vinhos DE EXEMPLO — preços e vinhos são demonstrativos; o dono edita tudo em /admin/cardapio */
export const defaultProducts = [
  { id: '1', name: 'Picanha na brasa', area: 'comidas', category: 'principal', price: 850, available: true, featured: true, image: 'steak-wide', tag: 'Prato da casa', description: 'Corte suculento, grelhado no ponto e servido com batata rústica e molho da casa.', allergens: '' },
  { id: '2', name: 'Frango à lenha', area: 'comidas', category: 'principal', price: 520, available: true, featured: true, image: 'pasta', tag: 'Favorito', description: 'Marinado com ervas e citrinos, assado lentamente e finalizado sobre a brasa.', allergens: '' },
  { id: '3', name: 'Legumes tostados', area: 'comidas', category: 'vegetariano', price: 390, available: true, featured: true, image: 'ingredients', tag: 'Vegetariano', description: 'Legumes da época, tostados com azeite, alho e ervas frescas.', allergens: '' },
  { id: '4', name: 'Costela de porco', area: 'comidas', category: 'principal', price: 790, available: true, featured: false, image: 'grill', tag: 'Da brasa', description: 'Cozinhada lentamente, com glaze de especiarias e acompanhamento do dia.', allergens: '' },
  { id: '5', name: 'Salada da horta', area: 'comidas', category: 'entrada', price: 350, available: true, featured: false, image: 'ingredients', tag: 'Fresco', description: 'Folhas frescas, tomate, cebola roxa e vinagrete cítrico.', allergens: '' },
  { id: '6', name: 'Mousse de chocolate', area: 'comidas', category: 'sobremesa', price: 240, available: true, featured: false, image: 'pasta', tag: 'Doce final', description: 'Chocolate intenso, textura leve e um toque de flor de sal.', allergens: '' },
  { id: '7', name: 'Hambúrguer artesanal', area: 'comidas', category: 'principal', price: 590, available: true, featured: false, image: 'burger', tag: 'Favorito', description: 'Pão brioche tostado, carne grelhada, queijo derretido e molho da casa.', allergens: '' },
  { id: '8', name: 'Tinto da casa (garrafa)', area: 'vinhos', category: 'tinto', price: 1200, available: true, featured: false, image: 'guests', tag: 'Exemplo', description: 'Vinho de exemplo. Substitui pela carta real em /admin/cardapio.', allergens: '' },
  { id: '9', name: 'Branco da casa (garrafa)', area: 'vinhos', category: 'branco', price: 1100, available: true, featured: false, image: 'guests', tag: 'Exemplo', description: 'Vinho de exemplo. Substitui pela carta real em /admin/cardapio.', allergens: '' },
  { id: '10', name: 'Espumante (garrafa)', area: 'vinhos', category: 'espumante', price: 1800, available: true, featured: false, image: 'interior', tag: 'Exemplo', description: 'Vinho de exemplo. Substitui pela carta real em /admin/cardapio.', allergens: '' }
];

/* Espaços. serves: 'comidas' (só comidas) | 'vinhos' (só vinhos) | 'ambos'. vip: lugar reservado/VIP. */
export const defaultSpaces = [
  { id: 'salao', name: 'Salão principal', description: 'O ambiente da casa, com mesas de madeira e luz âmbar. Ideal para jantares e almoços em grupo.', serves: 'ambos', vip: false, capacity: 40, minSpend: 0, image: 'interior', active: true },
  { id: 'vip', name: 'Sala VIP', description: 'Sala reservada, com atendimento dedicado. Para ocasiões especiais e reuniões.', serves: 'ambos', vip: true, capacity: 12, minSpend: 5000, image: 'guests', active: true },
  { id: 'wine', name: 'Wine Bar', description: 'Espaço só de vinhos e petiscos de balcão. Sem refeições completas.', serves: 'vinhos', vip: false, capacity: 16, minSpend: 0, image: 'ingredients', active: true },
  { id: 'cozinha', name: 'Mesa do Chef', description: 'Lugares junto à brasa, só para comidas. Vês a cozinha a trabalhar.', serves: 'comidas', vip: false, capacity: 8, minSpend: 0, image: 'chef', active: true }
];
