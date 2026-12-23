/**
 * catalog.js
 * Todo lo que un personaje puede usar. Solo datos: los modelos 3D están en
 * src/avatar/models. Para agregar un objeto, súmalo aquí y crea su modelo allí
 * con el mismo id (un test avisa si falta).
 *
 * Cada objeto se consigue de una de estas formas:
 *   - free: true            viene de regalo
 *   - price: 90             se compra con monedas
 *   - reward: { area, level } se gana al llegar a ese nivel en un área
 */

export const BODIES = [
    { id: "female", label: "Femenino" },
    { id: "male", label: "Masculino" },
];

export const SKINS = [
    { id: "porcelain", label: "Porcelana", hex: "#fbdcc8" },
    { id: "light", label: "Clara", hex: "#f2c29f" },
    { id: "warm", label: "Cálida", hex: "#dfa477" },
    { id: "olive", label: "Oliva", hex: "#c08553" },
    { id: "brown", label: "Morena", hex: "#95602f" },
    { id: "deep", label: "Oscura", hex: "#5f3a22" },
];

export const HAIR_COLORS = [
    { id: "black", label: "Negro", hex: "#221c20" },
    { id: "brown", label: "Castaño", hex: "#5b3621" },
    { id: "chestnut", label: "Caoba", hex: "#8f4425" },
    { id: "blonde", label: "Rubio", hex: "#e2b45c" },
    { id: "red", label: "Pelirrojo", hex: "#cf5426" },
    { id: "silver", label: "Plateado", hex: "#cdd3de" },
    { id: "pink", label: "Rosa", hex: "#ee79ac" },
    { id: "blue", label: "Azul", hex: "#4a7ee0" },
];

export const CLOTH_COLORS = [
    { id: "white", label: "Blanco", hex: "#eef0f4" },
    { id: "graphite", label: "Grafito", hex: "#363b4a" },
    { id: "red", label: "Rojo", hex: "#dc4650" },
    { id: "orange", label: "Naranja", hex: "#f08a3c" },
    { id: "yellow", label: "Amarillo", hex: "#f3c542" },
    { id: "green", label: "Verde", hex: "#3fae72" },
    { id: "teal", label: "Turquesa", hex: "#2fb0b5" },
    { id: "blue", label: "Azul", hex: "#4272d8" },
    { id: "violet", label: "Violeta", hex: "#8a5bd6" },
    { id: "pink", label: "Rosa", hex: "#ef7fae" },
];

// optional: se puede no llevar nada. focus: hacia dónde mira la cámara.
export const SLOTS = [
    { id: "hair", label: "Cabello", focus: "head" },
    { id: "top", label: "Torso", focus: "full" },
    { id: "bottom", label: "Piernas", focus: "full" },
    { id: "shoes", label: "Calzado", focus: "full" },
    { id: "head", label: "Cabeza", focus: "head", optional: true },
    { id: "face", label: "Cara", focus: "head", optional: true },
    { id: "back", label: "Espalda", focus: "full", optional: true },
    { id: "hand", label: "Mano", focus: "full", optional: true },
    { id: "pet", label: "Mascota", focus: "full", optional: true },
];

// color: el inicial de los objetos que se pueden teñir
export const ITEMS = [
    // Cabello (gratis: es parte de quién eres)
    { id: "hair-short", slot: "hair", name: "Corto", free: true },
    { id: "hair-quiff", slot: "hair", name: "Jopo", free: true },
    { id: "hair-spiky", slot: "hair", name: "En punta", free: true },
    { id: "hair-curly", slot: "hair", name: "Rizado", free: true },
    { id: "hair-bob", slot: "hair", name: "Melena", free: true },
    { id: "hair-long", slot: "hair", name: "Largo", free: true },
    { id: "hair-ponytail", slot: "hair", name: "Coleta", free: true },
    { id: "hair-bun", slot: "hair", name: "Rodete", free: true },
    { id: "hair-braids", slot: "hair", name: "Trenzas", free: true },
    { id: "hair-none", slot: "hair", name: "Sin cabello", free: true },

    // Torso
    { id: "top-tee", slot: "top", name: "Remera", free: true, color: "blue" },
    { id: "top-tank", slot: "top", name: "Musculosa", free: true, color: "orange" },
    { id: "top-stripes", slot: "top", name: "Remera a rayas", price: 60, color: "red" },
    { id: "top-hoodie", slot: "top", name: "Buzo con capucha", price: 90, color: "violet" },
    { id: "top-dress", slot: "top", name: "Vestido", price: 110, color: "pink", hidesBottom: true },
    { id: "top-jacket", slot: "top", name: "Campera", price: 150, color: "green" },
    { id: "top-blazer", slot: "top", name: "Traje", price: 220, color: "graphite" },
    { id: "top-robe", slot: "top", name: "Túnica arcana", price: 300, color: "violet", hidesBottom: true },
    { id: "top-armor", slot: "top", name: "Armadura", price: 450, color: "red" },

    // Piernas
    { id: "bottom-jeans", slot: "bottom", name: "Pantalón", free: true, color: "graphite" },
    { id: "bottom-shorts", slot: "bottom", name: "Short", free: true, color: "teal" },
    { id: "bottom-skirt", slot: "bottom", name: "Pollera", price: 60, color: "pink" },
    { id: "bottom-joggers", slot: "bottom", name: "Jogging", price: 70, color: "graphite" },
    { id: "bottom-greaves", slot: "bottom", name: "Grebas", price: 250, color: "red" },

    // Calzado
    { id: "shoes-sneakers", slot: "shoes", name: "Zapatillas", free: true, color: "white" },
    { id: "shoes-boots", slot: "shoes", name: "Botas", price: 80, color: "graphite" },
    { id: "shoes-skates", slot: "shoes", name: "Patines", price: 160, color: "pink" },

    // Cabeza
    { id: "head-cap", slot: "head", name: "Gorra", price: 60, color: "red" },
    { id: "head-beanie", slot: "head", name: "Gorro de lana", price: 60, color: "yellow" },
    { id: "head-cat", slot: "head", name: "Orejas de gato", price: 90, color: "graphite" },
    { id: "head-flowers", slot: "head", name: "Corona de flores", price: 100 },
    { id: "head-headphones", slot: "head", name: "Auriculares", price: 130, color: "teal" },
    { id: "head-wizard", slot: "head", name: "Sombrero de mago", price: 200, color: "violet" },

    // Cara
    { id: "face-moustache", slot: "face", name: "Bigote", price: 40 },
    { id: "face-glasses", slot: "face", name: "Anteojos", price: 50, color: "graphite" },
    { id: "face-sunglasses", slot: "face", name: "Lentes de sol", price: 80, color: "graphite" },
    { id: "face-mask", slot: "face", name: "Antifaz", price: 120, color: "red" },

    // Espalda
    { id: "back-backpack", slot: "back", name: "Mochila", price: 90, color: "orange" },
    { id: "back-cape", slot: "back", name: "Capa", price: 180, color: "red" },
    { id: "back-butterfly", slot: "back", name: "Alas de mariposa", price: 320, color: "pink" },

    // Mano
    { id: "hand-umbrella", slot: "hand", name: "Paraguas", price: 90, color: "yellow" },
    { id: "hand-wand", slot: "hand", name: "Varita mágica", price: 120 },
    { id: "hand-sword", slot: "hand", name: "Espada", price: 160 },

    // Mascotas
    { id: "pet-slime", slot: "pet", name: "Slime", price: 180, color: "green" },
    { id: "pet-cat", slot: "pet", name: "Gato", price: 300, color: "orange" },

    // Premios por nivel: no se venden
    { id: "hand-book", slot: "hand", name: "Libro del saber", reward: { area: "education", level: 2 } },
    { id: "head-graduate", slot: "head", name: "Birrete", reward: { area: "education", level: 5 } },
    { id: "pet-owl", slot: "pet", name: "Búho sabio", reward: { area: "education", level: 10 } },
    { id: "head-sweatband", slot: "head", name: "Vincha deportiva", color: "red", reward: { area: "health", level: 2 } },
    { id: "hand-dumbbell", slot: "hand", name: "Mancuerna", reward: { area: "health", level: 5 } },
    { id: "back-phoenix", slot: "back", name: "Alas de fénix", reward: { area: "health", level: 10 } },
    { id: "hand-plant", slot: "hand", name: "Planta en maceta", reward: { area: "home", level: 2 } },
    { id: "head-chef", slot: "head", name: "Gorro de chef", reward: { area: "home", level: 5 } },
    { id: "pet-robot", slot: "pet", name: "Robot ayudante", color: "teal", reward: { area: "home", level: 10 } },
    { id: "hand-coin", slot: "hand", name: "Moneda gigante", reward: { area: "finances", level: 2 } },
    { id: "head-tophat", slot: "head", name: "Galera", color: "graphite", reward: { area: "finances", level: 5 } },
    { id: "head-crown", slot: "head", name: "Corona real", reward: { area: "finances", level: 10 } },
    { id: "hand-brush", slot: "hand", name: "Pincel de artista", color: "blue", reward: { area: "hobbies", level: 2 } },
    { id: "back-guitar", slot: "back", name: "Guitarra", color: "orange", reward: { area: "hobbies", level: 5 } },
    { id: "back-starcape", slot: "back", name: "Capa de estrellas", reward: { area: "hobbies", level: 10 } },
    { id: "hand-balloon", slot: "hand", name: "Globo corazón", color: "red", reward: { area: "social", level: 2 } },
    { id: "head-party", slot: "head", name: "Gorro de fiesta", color: "teal", reward: { area: "social", level: 5 } },
    { id: "pet-dog", slot: "pet", name: "Perro fiel", color: "white", reward: { area: "social", level: 10 } },
];

const ITEMS_BY_ID = new Map(ITEMS.map(item => [item.id, item]));

export const getItem = (id) => ITEMS_BY_ID.get(id) || null;
export const getSlot = (id) => SLOTS.find(slot => slot.id === id);
export const getSlotItems = (slotId) => ITEMS.filter(item => item.slot === slotId);
export const getHex = (palette, id) => (palette.find(c => c.id === id) || palette[0]).hex;

const BASE_LOOK = { skin: "light", hairColor: "brown", colors: {} };
const NOTHING = { head: null, face: null, back: null, hand: null, pet: null };

/** Aspecto inicial de cada modelo. Todo se puede cambiar después. */
export const createAvatar = (body) => ({
    ...BASE_LOOK,
    body,
    equipped: body === "male"
        ? { ...NOTHING, hair: "hair-short", top: "top-tee", bottom: "bottom-jeans", shoes: "shoes-sneakers" }
        : { ...NOTHING, hair: "hair-long", top: "top-tank", bottom: "bottom-shorts", shoes: "shoes-sneakers" },
});

/** Completa lo que falte y descarta objetos que ya no existan. */
export const resolveAvatar = (avatar) => {
    const base = createAvatar(avatar?.body === "male" ? "male" : "female");
    const equipped = Object.fromEntries(SLOTS.map(({ id, optional }) => {
        const item = getItem(avatar?.equipped?.[id]);
        return [id, item?.slot === id ? item.id : (optional ? null : base.equipped[id])];
    }));
    return { ...base, ...avatar, body: base.body, equipped, colors: { ...avatar?.colors } };
};

/** Id del color con el que se ve un objeto, o null si no se puede teñir. */
export const getItemColor = (avatar, item) => (item?.color ? avatar?.colors?.[item.id] || item.color : null);
