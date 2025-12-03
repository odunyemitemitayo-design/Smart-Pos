
import { Category, Product, Supplier } from './types';

export const SUPPLIERS: Supplier[] = [
  {
    id: 'sup_01',
    name: 'Beans & Co. Roasters',
    contactPerson: 'Mike Coffee',
    email: 'orders@beansandco.com',
    phone: '(555) 123-4567',
    address: '123 Roast Ave, Seattle, WA',
    category: 'Coffee'
  },
  {
    id: 'sup_02',
    name: 'Global Tea Imports',
    contactPerson: 'Sarah Leaf',
    email: 'wholesale@globaltea.com',
    phone: '(555) 987-6543',
    address: '456 Green Way, Portland, OR',
    category: 'Tea'
  },
  {
    id: 'sup_03',
    name: 'Fresh Farm Logistics',
    contactPerson: 'Tom Grower',
    email: 'tom@freshfarms.com',
    phone: '(555) 222-3333',
    address: '789 Valley Rd, Salinas, CA',
    category: 'Produce'
  },
  {
    id: 'sup_04',
    name: 'Bakery Supplies Inc.',
    contactPerson: 'Chef Jean',
    email: 'jean@bakerysupplies.com',
    phone: '(555) 444-5555',
    address: '101 Flour St, San Francisco, CA',
    category: 'Bakery'
  },
  {
    id: 'sup_05',
    name: 'Sweet Tooth Distributors',
    contactPerson: 'Candy Maker',
    email: 'sales@sweettooth.com',
    phone: '(555) 777-8888',
    address: '202 Sugar Ln, Austin, TX',
    category: 'Dessert'
  },
  {
    id: 'sup_06',
    name: 'Eco Packaging Solutions',
    contactPerson: 'Green Dave',
    email: 'dave@ecopack.com',
    phone: '(555) 666-9999',
    address: '303 Recycle Blvd, Denver, CO',
    category: 'Supplies'
  }
];

// Helper to get a date in the future or past
const getDate = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

export const PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Caramel Macchiato',
    price: 5.50,
    category: Category.COFFEE,
    image: 'https://picsum.photos/400/400?random=1',
    description: 'Espresso mixed with vanilla syrup and steamed milk, topped with caramel drizzle.',
    calories: 250,
    stock: 45,
    costPrice: 2.50,
    margin: 120,
    barcode: '8839291001',
    reference: 'REF-CM01',
    supplier: 'Beans & Co. Roasters',
    supplierId: 'sup_01',
    expiryDate: getDate(180) // 6 months out
  },
  {
    id: '2',
    name: 'Iced Americano',
    price: 3.75,
    category: Category.COFFEE,
    image: 'https://picsum.photos/400/400?random=2',
    description: 'Espresso shots topped with cold water and ice.',
    calories: 15,
    stock: 120,
    costPrice: 0.80,
    margin: 368,
    barcode: '8839291002',
    reference: 'REF-IA02',
    supplier: 'Beans & Co. Roasters',
    supplierId: 'sup_01',
    expiryDate: getDate(365)
  },
  {
    id: '3',
    name: 'Cappuccino',
    price: 4.50,
    category: Category.COFFEE,
    image: 'https://picsum.photos/400/400?random=3',
    description: 'Dark, rich espresso lying in wait under a smoothed and stretched layer of thick milk foam.',
    calories: 120,
    stock: 30,
    costPrice: 1.50,
    margin: 200,
    barcode: '8839291003',
    reference: 'REF-CP03',
    supplier: 'Beans & Co. Roasters',
    supplierId: 'sup_01',
    expiryDate: getDate(90)
  },
  {
    id: '4',
    name: 'Matcha Latte',
    price: 5.25,
    category: Category.TEA,
    image: 'https://picsum.photos/400/400?random=4',
    description: 'Smooth and creamy matcha sweetened just right and served with steamed milk.',
    calories: 200,
    stock: 15,
    costPrice: 2.00,
    margin: 162.5,
    barcode: '8839291004',
    reference: 'REF-ML04',
    supplier: 'Global Tea Imports',
    supplierId: 'sup_02',
    expiryDate: getDate(60)
  },
  {
    id: '5',
    name: 'Earl Grey Tea',
    price: 3.00,
    category: Category.TEA,
    image: 'https://picsum.photos/400/400?random=5',
    description: 'Black tea infused with the oil of bergamot.',
    calories: 0,
    stock: 200,
    costPrice: 0.50,
    margin: 500,
    barcode: '8839291005',
    reference: 'REF-EG05',
    supplier: 'Global Tea Imports',
    supplierId: 'sup_02',
    expiryDate: getDate(365)
  },
  {
    id: '6',
    name: 'Avocado Toast',
    price: 8.50,
    category: Category.FOOD,
    image: 'https://picsum.photos/400/400?random=6',
    description: 'Sourdough toast topped with smashed avocado, chili flakes, and sea salt.',
    calories: 350,
    stock: 12,
    costPrice: 3.50,
    margin: 142,
    barcode: '8839291006',
    reference: 'REF-AT06',
    supplier: 'Fresh Farm Logistics',
    supplierId: 'sup_03',
    expiryDate: getDate(4) // Expiring soon
  },
  {
    id: '7',
    name: 'Croissant Sandwich',
    price: 7.00,
    category: Category.FOOD,
    image: 'https://picsum.photos/400/400?random=7',
    description: 'Buttery croissant filled with ham and swiss cheese.',
    calories: 420,
    stock: 8,
    costPrice: 3.00,
    margin: 133,
    barcode: '8839291007',
    reference: 'REF-CS07',
    supplier: 'Bakery Supplies Inc.',
    supplierId: 'sup_04',
    expiryDate: getDate(2) // Expiring soon
  },
  {
    id: '8',
    name: 'Blueberry Muffin',
    price: 3.50,
    category: Category.DESSERT,
    image: 'https://picsum.photos/400/400?random=8',
    description: 'Moist muffin packed with fresh blueberries and a crumble topping.',
    calories: 380,
    stock: 24,
    costPrice: 1.00,
    margin: 250,
    barcode: '8839291008',
    reference: 'REF-BM08',
    supplier: 'Bakery Supplies Inc.',
    supplierId: 'sup_04',
    expiryDate: getDate(3)
  },
  {
    id: '9',
    name: 'Chocolate Chip Cookie',
    price: 2.50,
    category: Category.DESSERT,
    image: 'https://picsum.photos/400/400?random=9',
    description: 'Classic soft and chewy cookie loaded with chocolate chips.',
    calories: 210,
    stock: 50,
    costPrice: 0.75,
    margin: 233,
    barcode: '8839291009',
    reference: 'REF-CC09',
    supplier: 'Bakery Supplies Inc.',
    supplierId: 'sup_04',
    expiryDate: getDate(14)
  },
  {
    id: '10',
    name: 'Cheesecake Slice',
    price: 6.00,
    category: Category.DESSERT,
    image: 'https://picsum.photos/400/400?random=10',
    description: 'Creamy New York style cheesecake with a graham cracker crust.',
    calories: 450,
    stock: 10,
    costPrice: 2.50,
    margin: 140,
    barcode: '8839291010',
    reference: 'REF-CS10',
    supplier: 'Sweet Tooth Distributors',
    supplierId: 'sup_05',
    expiryDate: getDate(-2) // Expired
  },
  {
    id: '11',
    name: 'Turkey Club',
    price: 9.50,
    category: Category.FOOD,
    image: 'https://picsum.photos/400/400?random=11',
    description: 'Triple-decker sandwich with turkey, bacon, lettuce, and tomato.',
    calories: 550,
    stock: 5,
    costPrice: 4.50,
    margin: 111,
    barcode: '8839291011',
    reference: 'REF-TC11',
    supplier: 'Fresh Farm Logistics',
    supplierId: 'sup_03',
    expiryDate: getDate(5)
  },
  {
    id: '12',
    name: 'Espresso',
    price: 2.50,
    category: Category.COFFEE,
    image: 'https://picsum.photos/400/400?random=12',
    description: 'Our signature dark roast espresso blend.',
    calories: 5,
    stock: 500,
    costPrice: 0.40,
    margin: 525,
    barcode: '8839291012',
    reference: 'REF-ES12',
    supplier: 'Beans & Co. Roasters',
    supplierId: 'sup_01',
    expiryDate: getDate(180)
  }
];

export const CATEGORIES = Object.values(Category);
