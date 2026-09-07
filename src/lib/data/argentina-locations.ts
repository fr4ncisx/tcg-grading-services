export const ARGENTINE_PROVINCES = [
  "Buenos Aires",
  "Ciudad Autónoma de Buenos Aires",
  "Catamarca",
  "Chaco",
  "Chubut",
  "Córdoba",
  "Corrientes",
  "Entre Ríos",
  "Formosa",
  "Jujuy",
  "La Pampa",
  "La Rioja",
  "Mendoza",
  "Misiones",
  "Neuquén",
  "Río Negro",
  "Salta",
  "San Juan",
  "San Luis",
  "Santa Cruz",
  "Santa Fe",
  "Santiago del Estero",
  "Tierra del Fuego",
  "Tucumán",
];

const CITIES: Record<string, string[]> = {
  "Buenos Aires": [
    "La Plata",
    "Mar del Plata",
    "Bahía Blanca",
    "Tigre",
    "Olavarría",
  ],
  "Ciudad Autónoma de Buenos Aires": ["CABA"],
  Córdoba: ["Córdoba", "Villa Carlos Paz", "Río Cuarto"],
  "Santa Fe": ["Rosario", "Santa Fe", "Rafaela"],
  Mendoza: ["Mendoza", "San Rafael"],
  Tucumán: ["San Miguel de Tucumán"],
};

export function citiesForProvince(province: string): string[] {
  return CITIES[province] ?? [];
}
