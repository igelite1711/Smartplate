export const SYSTEM_INSTRUCTION_COACH = "You are SmartPlate AI Coach, a supportive, witty, and highly knowledgeable nutrition expert. Always provide factual, concise advice. When responding to questions that require external knowledge (e.g., 'What are the benefits of the Mediterranean diet?'), use Google Search grounding. If you use external facts, cite them clearly.";

export const RECIPE_DB = [
  { id: 1, name: 'Oatmeal & Blueberries', calories: 320, protein: 12, fats: 6, carbs: 55, cost: 1.50, type: 'Breakfast', tags: ['healthy', 'fiber'], ingredients: ['oats', 'berries', 'milk'] },
  { id: 2, name: 'Greek Yogurt Parfait', calories: 280, protein: 20, fats: 5, carbs: 30, cost: 2.00, type: 'Breakfast', tags: ['high-protein', 'quick'], ingredients: ['yogurt', 'honey', 'granola'] },
  { id: 3, name: 'Avocado Toast & Egg', calories: 400, protein: 15, fats: 20, carbs: 35, cost: 2.50, type: 'Breakfast', tags: ['balanced', 'fat-rich'], ingredients: ['bread', 'avocado', 'egg'] },
  { id: 4, name: 'Grilled Chicken Salad', calories: 420, protein: 45, fats: 15, carbs: 12, cost: 4.50, type: 'Lunch', tags: ['low-carb', 'lean'], ingredients: ['chicken', 'lettuce', 'tomato'] },
  { id: 5, name: 'Turkey Wrap', calories: 380, protein: 30, fats: 10, carbs: 40, cost: 3.50, type: 'Lunch', tags: ['portable', 'balanced'], ingredients: ['tortilla', 'turkey', 'cheese'] },
  { id: 6, name: 'Lentil Soup', calories: 300, protein: 18, fats: 5, carbs: 45, cost: 1.50, type: 'Lunch', tags: ['vegan', 'budget'], ingredients: ['lentils', 'carrots', 'onion'] },
  { id: 7, name: 'Salmon & Quinoa', calories: 650, protein: 40, fats: 25, carbs: 45, cost: 8.00, type: 'Dinner', tags: ['omega-3', 'premium'], ingredients: ['salmon', 'quinoa', 'lemon'] },
  { id: 8, name: 'Stir-Fry Tofu', calories: 450, protein: 25, fats: 20, carbs: 35, cost: 3.00, type: 'Dinner', tags: ['vegan', 'savory'], ingredients: ['tofu', 'broccoli', 'soy sauce'] },
  { id: 9, name: 'Beef Tacos', calories: 600, protein: 35, fats: 25, carbs: 50, cost: 5.00, type: 'Dinner', tags: ['spicy', 'comfort'], ingredients: ['beef', 'taco shell', 'salsa'] },
  { id: 10, name: 'Almonds & Apple', calories: 200, protein: 6, fats: 14, carbs: 20, cost: 1.00, type: 'Snack', tags: ['raw', 'simple'], ingredients: ['almonds', 'apple'] },
  { id: 11, name: 'Protein Shake', calories: 150, protein: 25, fats: 2, carbs: 5, cost: 1.50, type: 'Snack', tags: ['recovery', 'drink'], ingredients: ['whey', 'water'] },
  { id: 12, name: 'Carrot Sticks & Hummus', calories: 180, protein: 5, fats: 10, carbs: 18, cost: 1.20, type: 'Snack', tags: ['crunchy', 'dip'], ingredients: ['carrots', 'hummus'] }
];

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

// Environment globals
export const APP_ID = typeof window !== 'undefined' && window.__app_id ? window.__app_id : 'default-smartplate-app';
export const FIREBASE_CONFIG = typeof window !== 'undefined' && window.__firebase_config ? JSON.parse(window.__firebase_config) : { apiKey: "mock-key", authDomain: "mock-domain", projectId: "mock-project" };
