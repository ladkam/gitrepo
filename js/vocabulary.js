/**
 * LinguaQuest - Spanish Vocabulary Database
 * Contains all words, categories, and related data
 */

const VocabularyDB = {
    // Word categories with emoji icons
    categories: {
        basics: { name: 'Basics', icon: '💬', color: '#3498db' },
        greetings: { name: 'Greetings', icon: '👋', color: '#e74c3c' },
        food: { name: 'Food', icon: '🍕', color: '#e67e22' },
        animals: { name: 'Animals', icon: '🐱', color: '#9b59b6' },
        colors: { name: 'Colors', icon: '🎨', color: '#1abc9c' },
        numbers: { name: 'Numbers', icon: '🔢', color: '#f39c12' },
        family: { name: 'Family', icon: '👨‍👩‍👧', color: '#e91e63' },
        places: { name: 'Places', icon: '🏠', color: '#00bcd4' },
        time: { name: 'Time', icon: '⏰', color: '#795548' },
        verbs: { name: 'Verbs', icon: '🏃', color: '#607d8b' },
        adjectives: { name: 'Adjectives', icon: '✨', color: '#ff5722' },
        body: { name: 'Body', icon: '🫀', color: '#4caf50' }
    },

    // All vocabulary words
    words: [
        // BASICS (Fundamentals - first encounters)
        { id: 1, spanish: 'Hola', english: 'Hello', category: 'basics', level: 1, icon: '👋' },
        { id: 2, spanish: 'Sí', english: 'Yes', category: 'basics', level: 1, icon: '✅' },
        { id: 3, spanish: 'No', english: 'No', category: 'basics', level: 1, icon: '❌' },
        { id: 4, spanish: 'Por favor', english: 'Please', category: 'basics', level: 1, icon: '🙏' },
        { id: 5, spanish: 'Gracias', english: 'Thank you', category: 'basics', level: 1, icon: '💝' },
        { id: 6, spanish: 'De nada', english: "You're welcome", category: 'basics', level: 1, icon: '😊' },
        { id: 7, spanish: 'Perdón', english: 'Sorry/Excuse me', category: 'basics', level: 1, icon: '😅' },
        { id: 8, spanish: 'Agua', english: 'Water', category: 'basics', level: 1, icon: '💧' },
        { id: 9, spanish: 'Yo', english: 'I', category: 'basics', level: 1, icon: '🙋' },
        { id: 10, spanish: 'Tú', english: 'You', category: 'basics', level: 1, icon: '👉' },
        { id: 11, spanish: 'Él', english: 'He', category: 'basics', level: 1, icon: '👨' },
        { id: 12, spanish: 'Ella', english: 'She', category: 'basics', level: 1, icon: '👩' },
        { id: 13, spanish: 'Nosotros', english: 'We', category: 'basics', level: 2, icon: '👥' },
        { id: 14, spanish: 'Qué', english: 'What', category: 'basics', level: 1, icon: '❓' },
        { id: 15, spanish: 'Dónde', english: 'Where', category: 'basics', level: 1, icon: '📍' },

        // GREETINGS
        { id: 16, spanish: 'Buenos días', english: 'Good morning', category: 'greetings', level: 1, icon: '🌅' },
        { id: 17, spanish: 'Buenas tardes', english: 'Good afternoon', category: 'greetings', level: 1, icon: '☀️' },
        { id: 18, spanish: 'Buenas noches', english: 'Good night', category: 'greetings', level: 1, icon: '🌙' },
        { id: 19, spanish: 'Adiós', english: 'Goodbye', category: 'greetings', level: 1, icon: '👋' },
        { id: 20, spanish: 'Hasta luego', english: 'See you later', category: 'greetings', level: 1, icon: '🤙' },
        { id: 21, spanish: 'Mucho gusto', english: 'Nice to meet you', category: 'greetings', level: 2, icon: '🤝' },
        { id: 22, spanish: 'Cómo estás', english: 'How are you', category: 'greetings', level: 1, icon: '💭' },
        { id: 23, spanish: 'Muy bien', english: 'Very well', category: 'greetings', level: 1, icon: '👍' },
        { id: 24, spanish: 'Bienvenido', english: 'Welcome', category: 'greetings', level: 2, icon: '🎉' },
        { id: 25, spanish: 'Hasta mañana', english: 'See you tomorrow', category: 'greetings', level: 2, icon: '📅' },

        // ANIMALS
        { id: 26, spanish: 'El gato', english: 'The cat', category: 'animals', level: 1, icon: '🐱' },
        { id: 27, spanish: 'El perro', english: 'The dog', category: 'animals', level: 1, icon: '🐕' },
        { id: 28, spanish: 'El pájaro', english: 'The bird', category: 'animals', level: 1, icon: '🐦' },
        { id: 29, spanish: 'El pez', english: 'The fish', category: 'animals', level: 1, icon: '🐟' },
        { id: 30, spanish: 'El caballo', english: 'The horse', category: 'animals', level: 2, icon: '🐴' },
        { id: 31, spanish: 'La vaca', english: 'The cow', category: 'animals', level: 2, icon: '🐄' },
        { id: 32, spanish: 'El cerdo', english: 'The pig', category: 'animals', level: 2, icon: '🐷' },
        { id: 33, spanish: 'El pollo', english: 'The chicken', category: 'animals', level: 2, icon: '🐔' },
        { id: 34, spanish: 'El ratón', english: 'The mouse', category: 'animals', level: 2, icon: '🐭' },
        { id: 35, spanish: 'El oso', english: 'The bear', category: 'animals', level: 2, icon: '🐻' },
        { id: 36, spanish: 'El león', english: 'The lion', category: 'animals', level: 3, icon: '🦁' },
        { id: 37, spanish: 'El elefante', english: 'The elephant', category: 'animals', level: 3, icon: '🐘' },
        { id: 38, spanish: 'La mariposa', english: 'The butterfly', category: 'animals', level: 3, icon: '🦋' },
        { id: 39, spanish: 'El conejo', english: 'The rabbit', category: 'animals', level: 2, icon: '🐰' },
        { id: 40, spanish: 'La serpiente', english: 'The snake', category: 'animals', level: 3, icon: '🐍' },

        // COLORS
        { id: 41, spanish: 'Rojo', english: 'Red', category: 'colors', level: 1, icon: '🔴' },
        { id: 42, spanish: 'Azul', english: 'Blue', category: 'colors', level: 1, icon: '🔵' },
        { id: 43, spanish: 'Verde', english: 'Green', category: 'colors', level: 1, icon: '🟢' },
        { id: 44, spanish: 'Amarillo', english: 'Yellow', category: 'colors', level: 1, icon: '🟡' },
        { id: 45, spanish: 'Negro', english: 'Black', category: 'colors', level: 1, icon: '⚫' },
        { id: 46, spanish: 'Blanco', english: 'White', category: 'colors', level: 1, icon: '⚪' },
        { id: 47, spanish: 'Naranja', english: 'Orange', category: 'colors', level: 2, icon: '🟠' },
        { id: 48, spanish: 'Morado', english: 'Purple', category: 'colors', level: 2, icon: '🟣' },
        { id: 49, spanish: 'Rosa', english: 'Pink', category: 'colors', level: 2, icon: '💗' },
        { id: 50, spanish: 'Marrón', english: 'Brown', category: 'colors', level: 2, icon: '🟤' },
        { id: 51, spanish: 'Gris', english: 'Gray', category: 'colors', level: 2, icon: '🩶' },
        { id: 52, spanish: 'Dorado', english: 'Gold', category: 'colors', level: 3, icon: '🌟' },

        // NUMBERS
        { id: 53, spanish: 'Uno', english: 'One', category: 'numbers', level: 1, icon: '1️⃣' },
        { id: 54, spanish: 'Dos', english: 'Two', category: 'numbers', level: 1, icon: '2️⃣' },
        { id: 55, spanish: 'Tres', english: 'Three', category: 'numbers', level: 1, icon: '3️⃣' },
        { id: 56, spanish: 'Cuatro', english: 'Four', category: 'numbers', level: 1, icon: '4️⃣' },
        { id: 57, spanish: 'Cinco', english: 'Five', category: 'numbers', level: 1, icon: '5️⃣' },
        { id: 58, spanish: 'Seis', english: 'Six', category: 'numbers', level: 1, icon: '6️⃣' },
        { id: 59, spanish: 'Siete', english: 'Seven', category: 'numbers', level: 1, icon: '7️⃣' },
        { id: 60, spanish: 'Ocho', english: 'Eight', category: 'numbers', level: 1, icon: '8️⃣' },
        { id: 61, spanish: 'Nueve', english: 'Nine', category: 'numbers', level: 1, icon: '9️⃣' },
        { id: 62, spanish: 'Diez', english: 'Ten', category: 'numbers', level: 1, icon: '🔟' },
        { id: 63, spanish: 'Veinte', english: 'Twenty', category: 'numbers', level: 2, icon: '📊' },
        { id: 64, spanish: 'Cien', english: 'One hundred', category: 'numbers', level: 3, icon: '💯' },
        { id: 65, spanish: 'Mil', english: 'One thousand', category: 'numbers', level: 3, icon: '🔢' },

        // FOOD
        { id: 66, spanish: 'La manzana', english: 'The apple', category: 'food', level: 1, icon: '🍎' },
        { id: 67, spanish: 'El pan', english: 'The bread', category: 'food', level: 1, icon: '🍞' },
        { id: 68, spanish: 'La leche', english: 'The milk', category: 'food', level: 1, icon: '🥛' },
        { id: 69, spanish: 'El queso', english: 'The cheese', category: 'food', level: 1, icon: '🧀' },
        { id: 70, spanish: 'El huevo', english: 'The egg', category: 'food', level: 1, icon: '🥚' },
        { id: 71, spanish: 'La carne', english: 'The meat', category: 'food', level: 2, icon: '🥩' },
        { id: 72, spanish: 'El pescado', english: 'The fish (food)', category: 'food', level: 2, icon: '🐟' },
        { id: 73, spanish: 'El arroz', english: 'The rice', category: 'food', level: 2, icon: '🍚' },
        { id: 74, spanish: 'La naranja', english: 'The orange', category: 'food', level: 1, icon: '🍊' },
        { id: 75, spanish: 'El plátano', english: 'The banana', category: 'food', level: 1, icon: '🍌' },
        { id: 76, spanish: 'La ensalada', english: 'The salad', category: 'food', level: 2, icon: '🥗' },
        { id: 77, spanish: 'La sopa', english: 'The soup', category: 'food', level: 2, icon: '🍲' },
        { id: 78, spanish: 'El café', english: 'The coffee', category: 'food', level: 1, icon: '☕' },
        { id: 79, spanish: 'El helado', english: 'The ice cream', category: 'food', level: 2, icon: '🍦' },
        { id: 80, spanish: 'El chocolate', english: 'The chocolate', category: 'food', level: 2, icon: '🍫' },

        // FAMILY
        { id: 81, spanish: 'La madre', english: 'The mother', category: 'family', level: 1, icon: '👩' },
        { id: 82, spanish: 'El padre', english: 'The father', category: 'family', level: 1, icon: '👨' },
        { id: 83, spanish: 'La hermana', english: 'The sister', category: 'family', level: 1, icon: '👧' },
        { id: 84, spanish: 'El hermano', english: 'The brother', category: 'family', level: 1, icon: '👦' },
        { id: 85, spanish: 'La abuela', english: 'The grandmother', category: 'family', level: 2, icon: '👵' },
        { id: 86, spanish: 'El abuelo', english: 'The grandfather', category: 'family', level: 2, icon: '👴' },
        { id: 87, spanish: 'El hijo', english: 'The son', category: 'family', level: 2, icon: '👦' },
        { id: 88, spanish: 'La hija', english: 'The daughter', category: 'family', level: 2, icon: '👧' },
        { id: 89, spanish: 'El bebé', english: 'The baby', category: 'family', level: 2, icon: '👶' },
        { id: 90, spanish: 'La familia', english: 'The family', category: 'family', level: 1, icon: '👨‍👩‍👧‍👦' },

        // PLACES
        { id: 91, spanish: 'La casa', english: 'The house', category: 'places', level: 1, icon: '🏠' },
        { id: 92, spanish: 'La escuela', english: 'The school', category: 'places', level: 1, icon: '🏫' },
        { id: 93, spanish: 'El parque', english: 'The park', category: 'places', level: 1, icon: '🌳' },
        { id: 94, spanish: 'La tienda', english: 'The store', category: 'places', level: 1, icon: '🏪' },
        { id: 95, spanish: 'El restaurante', english: 'The restaurant', category: 'places', level: 2, icon: '🍽️' },
        { id: 96, spanish: 'El hospital', english: 'The hospital', category: 'places', level: 2, icon: '🏥' },
        { id: 97, spanish: 'La playa', english: 'The beach', category: 'places', level: 2, icon: '🏖️' },
        { id: 98, spanish: 'La ciudad', english: 'The city', category: 'places', level: 2, icon: '🏙️' },
        { id: 99, spanish: 'El aeropuerto', english: 'The airport', category: 'places', level: 3, icon: '✈️' },
        { id: 100, spanish: 'La biblioteca', english: 'The library', category: 'places', level: 3, icon: '📚' },

        // TIME
        { id: 101, spanish: 'Hoy', english: 'Today', category: 'time', level: 1, icon: '📅' },
        { id: 102, spanish: 'Mañana', english: 'Tomorrow', category: 'time', level: 1, icon: '🌅' },
        { id: 103, spanish: 'Ayer', english: 'Yesterday', category: 'time', level: 1, icon: '📆' },
        { id: 104, spanish: 'Ahora', english: 'Now', category: 'time', level: 1, icon: '⏰' },
        { id: 105, spanish: 'Siempre', english: 'Always', category: 'time', level: 2, icon: '♾️' },
        { id: 106, spanish: 'Nunca', english: 'Never', category: 'time', level: 2, icon: '🚫' },
        { id: 107, spanish: 'La semana', english: 'The week', category: 'time', level: 2, icon: '📆' },
        { id: 108, spanish: 'El mes', english: 'The month', category: 'time', level: 2, icon: '🗓️' },
        { id: 109, spanish: 'El año', english: 'The year', category: 'time', level: 2, icon: '📅' },
        { id: 110, spanish: 'La hora', english: 'The hour', category: 'time', level: 2, icon: '🕐' },

        // VERBS (Common actions)
        { id: 111, spanish: 'Ser', english: 'To be', category: 'verbs', level: 1, icon: '🔷' },
        { id: 112, spanish: 'Estar', english: 'To be (state)', category: 'verbs', level: 2, icon: '🔶' },
        { id: 113, spanish: 'Tener', english: 'To have', category: 'verbs', level: 1, icon: '🤲' },
        { id: 114, spanish: 'Comer', english: 'To eat', category: 'verbs', level: 1, icon: '🍽️' },
        { id: 115, spanish: 'Beber', english: 'To drink', category: 'verbs', level: 1, icon: '🥤' },
        { id: 116, spanish: 'Hablar', english: 'To speak', category: 'verbs', level: 1, icon: '💬' },
        { id: 117, spanish: 'Caminar', english: 'To walk', category: 'verbs', level: 1, icon: '🚶' },
        { id: 118, spanish: 'Correr', english: 'To run', category: 'verbs', level: 2, icon: '🏃' },
        { id: 119, spanish: 'Dormir', english: 'To sleep', category: 'verbs', level: 1, icon: '😴' },
        { id: 120, spanish: 'Leer', english: 'To read', category: 'verbs', level: 2, icon: '📖' },
        { id: 121, spanish: 'Escribir', english: 'To write', category: 'verbs', level: 2, icon: '✍️' },
        { id: 122, spanish: 'Escuchar', english: 'To listen', category: 'verbs', level: 2, icon: '👂' },
        { id: 123, spanish: 'Ver', english: 'To see', category: 'verbs', level: 1, icon: '👀' },
        { id: 124, spanish: 'Querer', english: 'To want', category: 'verbs', level: 2, icon: '💕' },
        { id: 125, spanish: 'Poder', english: 'To be able to', category: 'verbs', level: 2, icon: '💪' },

        // ADJECTIVES
        { id: 126, spanish: 'Grande', english: 'Big', category: 'adjectives', level: 1, icon: '⬆️' },
        { id: 127, spanish: 'Pequeño', english: 'Small', category: 'adjectives', level: 1, icon: '⬇️' },
        { id: 128, spanish: 'Bueno', english: 'Good', category: 'adjectives', level: 1, icon: '👍' },
        { id: 129, spanish: 'Malo', english: 'Bad', category: 'adjectives', level: 1, icon: '👎' },
        { id: 130, spanish: 'Feliz', english: 'Happy', category: 'adjectives', level: 1, icon: '😊' },
        { id: 131, spanish: 'Triste', english: 'Sad', category: 'adjectives', level: 1, icon: '😢' },
        { id: 132, spanish: 'Caliente', english: 'Hot', category: 'adjectives', level: 2, icon: '🔥' },
        { id: 133, spanish: 'Frío', english: 'Cold', category: 'adjectives', level: 2, icon: '❄️' },
        { id: 134, spanish: 'Rápido', english: 'Fast', category: 'adjectives', level: 2, icon: '⚡' },
        { id: 135, spanish: 'Lento', english: 'Slow', category: 'adjectives', level: 2, icon: '🐢' },
        { id: 136, spanish: 'Nuevo', english: 'New', category: 'adjectives', level: 2, icon: '✨' },
        { id: 137, spanish: 'Viejo', english: 'Old', category: 'adjectives', level: 2, icon: '📜' },
        { id: 138, spanish: 'Bonito', english: 'Pretty', category: 'adjectives', level: 2, icon: '🌸' },
        { id: 139, spanish: 'Feo', english: 'Ugly', category: 'adjectives', level: 2, icon: '👹' },
        { id: 140, spanish: 'Fácil', english: 'Easy', category: 'adjectives', level: 2, icon: '✅' },
        { id: 141, spanish: 'Difícil', english: 'Difficult', category: 'adjectives', level: 2, icon: '😓' },

        // BODY
        { id: 142, spanish: 'La cabeza', english: 'The head', category: 'body', level: 2, icon: '🗣️' },
        { id: 143, spanish: 'Los ojos', english: 'The eyes', category: 'body', level: 1, icon: '👀' },
        { id: 144, spanish: 'La boca', english: 'The mouth', category: 'body', level: 1, icon: '👄' },
        { id: 145, spanish: 'La nariz', english: 'The nose', category: 'body', level: 2, icon: '👃' },
        { id: 146, spanish: 'Las manos', english: 'The hands', category: 'body', level: 1, icon: '🙌' },
        { id: 147, spanish: 'Los pies', english: 'The feet', category: 'body', level: 2, icon: '🦶' },
        { id: 148, spanish: 'El corazón', english: 'The heart', category: 'body', level: 2, icon: '❤️' },
        { id: 149, spanish: 'El pelo', english: 'The hair', category: 'body', level: 2, icon: '💇' },
        { id: 150, spanish: 'Las orejas', english: 'The ears', category: 'body', level: 2, icon: '👂' }
    ],

    // Get words by category
    getByCategory(category) {
        if (category === 'all') return this.words;
        return this.words.filter(w => w.category === category);
    },

    // Get words by level
    getByLevel(level) {
        return this.words.filter(w => w.level <= level);
    },

    // Get random words for battle options (excluding the correct one)
    getRandomOptions(correctWord, count = 3) {
        const sameCategory = this.words.filter(w =>
            w.id !== correctWord.id && w.category === correctWord.category
        );
        const otherWords = this.words.filter(w =>
            w.id !== correctWord.id && w.category !== correctWord.category
        );

        // Prefer same category for harder choices, mix with others
        const pool = [...sameCategory, ...sameCategory, ...otherWords];
        const shuffled = pool.sort(() => Math.random() - 0.5);

        return shuffled.slice(0, count);
    },

    // Get word by ID
    getById(id) {
        return this.words.find(w => w.id === id);
    },

    // Get total count
    getTotalCount() {
        return this.words.length;
    }
};

// NPC dialogue data
const NPCDialogues = {
    professor: [
        { text: "Welcome to the world of languages!", choices: null },
        { text: "My name is Professor Silva. I study words from around the world.", choices: null },
        { text: "In this world, words have power! You can catch them and add them to your WordDex.", choices: null },
        { text: "But first, tell me... what is your name?", choices: null, action: 'askName' },
        { text: "Ah, {name}! What a wonderful name!", choices: null },
        { text: "Now, choose how you'd like to look on your adventure.", choices: null, action: 'chooseAvatar' },
        { text: "Perfect! You're ready to begin your journey.", choices: null },
        { text: "Walk through the tall grass to encounter wild words. Answer correctly to catch them!", choices: null },
        { text: "Good luck, {name}! Your Spanish adventure begins now!", choices: null, action: 'startGame' }
    ],

    villager1: [
        { text: "Hola! Hello, traveler!", choices: null },
        {
            text: "Do you know what 'Hola' means?",
            choices: [
                { text: "Hello", correct: true, response: "Muy bien! You're learning fast!" },
                { text: "Goodbye", correct: false, response: "Not quite... 'Hola' means 'Hello'!" },
                { text: "Thank you", correct: false, response: "Close, but 'Hola' means 'Hello'!" }
            ]
        }
    ],

    shopkeeper: [
        { text: "Bienvenido a mi tienda!", choices: null },
        { text: "Welcome to my shop! I sell items to help you on your journey.", choices: null },
        {
            text: "Would you like to buy a Hint Potion? (Reveals one wrong answer)",
            choices: [
                { text: "Yes (50 coins)", action: 'buyHint' },
                { text: "No thanks", response: "Come back anytime!" }
            ]
        }
    ],

    gymLeader1: [
        { text: "So, you've made it to the first Gym!", choices: null },
        { text: "I am Rosa, the Basics Badge holder.", choices: null },
        { text: "To earn my badge, you must prove your knowledge of basic Spanish words.", choices: null },
        {
            text: "Are you ready for the challenge?",
            choices: [
                { text: "I'm ready!", action: 'startGymBattle' },
                { text: "Not yet...", response: "Come back when you've caught more words!" }
            ]
        }
    ]
};

// Map and area data
const MapData = {
    startingTown: {
        name: "Pueblo Inicio",
        englishName: "Starting Town",
        width: 20,
        height: 15,
        encounterRate: 0, // No encounters in town
        tiles: null, // Generated procedurally
        npcs: [
            { id: 'villager1', x: 5, y: 5, sprite: 'npc1' },
            { id: 'shopkeeper', x: 12, y: 4, sprite: 'shopkeeper' }
        ],
        exits: [
            { x: 10, y: 0, destination: 'route1', entryPoint: { x: 10, y: 14 } }
        ]
    },

    route1: {
        name: "Ruta 1",
        englishName: "Route 1",
        width: 20,
        height: 30,
        encounterRate: 15, // 15% chance per step in grass
        wordLevels: [1], // Only level 1 words appear here
        tiles: null,
        npcs: [],
        exits: [
            { x: 10, y: 29, destination: 'startingTown', entryPoint: { x: 10, y: 1 } },
            { x: 10, y: 0, destination: 'gym1', entryPoint: { x: 5, y: 9 } }
        ]
    },

    gym1: {
        name: "Gimnasio de Básicos",
        englishName: "Basics Gym",
        width: 12,
        height: 10,
        encounterRate: 0,
        tiles: null,
        npcs: [
            { id: 'gymLeader1', x: 6, y: 2, sprite: 'gymleader' }
        ],
        exits: [
            { x: 5, y: 9, destination: 'route1', entryPoint: { x: 10, y: 1 } }
        ]
    }
};

// Badges data
const BadgesData = [
    { id: 1, name: 'Basics Badge', spanishName: 'Medalla Básica', icon: '🔰', requirement: 'Defeat Rosa at Basics Gym' },
    { id: 2, name: 'Colors Badge', spanishName: 'Medalla de Colores', icon: '🎨', requirement: 'Defeat the Colors Gym Leader' },
    { id: 3, name: 'Animals Badge', spanishName: 'Medalla Animal', icon: '🦁', requirement: 'Defeat the Animals Gym Leader' },
    { id: 4, name: 'Food Badge', spanishName: 'Medalla Gourmet', icon: '🍽️', requirement: 'Defeat the Food Gym Leader' },
    { id: 5, name: 'Numbers Badge', spanishName: 'Medalla Numérica', icon: '🔢', requirement: 'Defeat the Numbers Gym Leader' },
    { id: 6, name: 'Family Badge', spanishName: 'Medalla Familiar', icon: '👨‍👩‍👧', requirement: 'Defeat the Family Gym Leader' },
    { id: 7, name: 'Verbs Badge', spanishName: 'Medalla Verbal', icon: '🏃', requirement: 'Defeat the Verbs Gym Leader' },
    { id: 8, name: 'Master Badge', spanishName: 'Medalla Maestra', icon: '👑', requirement: 'Defeat the Champion' }
];

// Level up requirements (XP needed for each level)
const LevelData = {
    xpForLevel: (level) => Math.floor(50 * Math.pow(1.5, level - 1)),
    maxLevel: 50,

    // Rewards at certain levels
    rewards: {
        5: { type: 'item', item: 'hintPotion', count: 3, message: 'You got 3 Hint Potions!' },
        10: { type: 'unlock', area: 'route2', message: 'Route 2 is now accessible!' },
        15: { type: 'item', item: 'superPotion', count: 2, message: 'You got 2 Super Potions!' },
        20: { type: 'unlock', area: 'route3', message: 'Route 3 is now accessible!' }
    }
};
