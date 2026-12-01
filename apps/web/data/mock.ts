export type Flavor = {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  price: number;
  color: string;
  image: string;
  categories: FlavorCategory[];
  characteristics: string[];
};

export type FlavorCategory = "cremoso" | "frutal";

export const flavors: Flavor[] = [
  {
    id: "lucuma",
    name: "Lúcuma especial",
    subtitle: "Dulce, cremosa y de aquí",
    description: "La reina de la casa, hecha con lúcuma peruana.",
    price: 2,
    color: "#e8a24a",
    image: "/assets/ice-pops.jpg",
    categories: ["cremoso"],
    characteristics: ["Lúcuma peruana", "Textura cremosa"],
  },
  {
    id: "fresa",
    name: "Fresa rellena",
    subtitle: "Frutal con sorpresa",
    description: "Fresa cremosa con centro suave para antojarse.",
    price: 1.5,
    color: "#f472b6",
    image: "/assets/ice-pops.jpg",
    categories: ["cremoso", "frutal"],
    characteristics: ["Fresa", "Centro suave"],
  },
  {
    id: "mango",
    name: "Mango menta",
    subtitle: "Tropical y refrescante",
    description: "Mango maduro con un toque fresco de menta.",
    price: 2,
    color: "#f6c854",
    image: "/assets/assorted-pops.webp",
    categories: ["frutal"],
    characteristics: ["Mango maduro", "Toque de menta"],
  },
  {
    id: "maracuya",
    name: "Maracuyá citrus",
    subtitle: "Ácido en su punto",
    description: "Maracuyá intenso para despertar el recreo.",
    price: 1.5,
    color: "#f5a444",
    image: "/assets/assorted-pops.webp",
    categories: ["frutal"],
    characteristics: ["Maracuyá intenso", "Ácido y refrescante"],
  },
  {
    id: "coco",
    name: "Coco cremoso",
    subtitle: "Suave como una nube",
    description: "Coco cremosito, frío y artesanal.",
    price: 2,
    color: "#c5e8e8",
    image: "/assets/ice-pop-pair.png",
    categories: ["cremoso"],
    characteristics: ["Coco", "Suave y artesanal"],
  },
];
