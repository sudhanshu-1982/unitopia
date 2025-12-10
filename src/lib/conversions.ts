import { Icons } from "@/components/icons";

type UnitData = {
  name: string;
  abbreviation: string;
};

type BaseUnitData = UnitData & { factor: number };

const createUnits = <T extends string>(units: Record<T, BaseUnitData>) => units;

const lengthUnits = createUnits({
  meters: { name: "Meters", abbreviation: "m", factor: 1 },
  kilometers: { name: "Kilometers", abbreviation: "km", factor: 1000 },
  centimeters: { name: "Centimeters", abbreviation: "cm", factor: 0.01 },
  millimeters: { name: "Millimeters", abbreviation: "mm", factor: 0.001 },
  miles: { name: "Miles", abbreviation: "mi", factor: 1609.34 },
  yards: { name: "Yards", abbreviation: "yd", factor: 0.9144 },
  feet: { name: "Feet", abbreviation: "ft", factor: 0.3048 },
  inches: { name: "Inches", abbreviation: "in", factor: 0.0254 },
});

const weightUnits = createUnits({
  grams: { name: "Grams", abbreviation: "g", factor: 1 },
  kilograms: { name: "Kilograms", abbreviation: "kg", factor: 1000 },
  milligrams: { name: "Milligrams", abbreviation: "mg", factor: 0.001 },
  pounds: { name: "Pounds", abbreviation: "lb", factor: 453.592 },
  ounces: { name: "Ounces", abbreviation: "oz", factor: 28.3495 },
});

const volumeUnits = createUnits({
  liters: { name: "Liters", abbreviation: "L", factor: 1 },
  milliliters: { name: "Milliliters", abbreviation: "mL", factor: 0.001 },
  gallons: { name: "Gallons (US)", abbreviation: "gal", factor: 3.78541 },
  quarts: { name: "Quarts (US)", abbreviation: "qt", factor: 0.946353 },
  pints: { name: "Pints (US)", abbreviation: "pt", factor: 0.473176 },
  cups: { name: "Cups (US)", abbreviation: "cup", factor: 0.24 },
});

const currencyUnits = createUnits({
  usd: { name: "US Dollar", abbreviation: "USD", factor: 1 },
  eur: { name: "Euro", abbreviation: "EUR", factor: 1.08 },
  gbp: { name: "British Pound", abbreviation: "GBP", factor: 1.27 },
  jpy: { name: "Japanese Yen", abbreviation: "JPY", factor: 0.0064 },
  cad: { name: "Canadian Dollar", abbreviation: "CAD", factor: 0.73 },
});

const temperatureUnits = {
  celsius: { name: "Celsius", abbreviation: "°C" },
  fahrenheit: { name: "Fahrenheit", abbreviation: "°F" },
  kelvin: { name: "Kelvin", abbreviation: "K" },
};

export const conversionOptions = {
  length: { name: "Length", icon: Icons.Length, units: lengthUnits },
  weight: { name: "Weight", icon: Icons.Weight, units: weightUnits },
  temperature: { name: "Temperature", icon: Icons.Temperature, units: temperatureUnits },
  volume: { name: "Volume", icon: Icons.Volume, units: volumeUnits },
  currency: { name: "Currency", icon: Icons.Currency, units: currencyUnits },
} as const;

export type ConversionCategory = keyof typeof conversionOptions;

type ConversionArgs = {
  value: number;
  category: string;
  sourceUnit: string;
  targetUnit: string;
};

export function convert({ value, category, sourceUnit, targetUnit }: ConversionArgs): number {
    if (sourceUnit === targetUnit) return value;

    const cat = category.toLowerCase() as ConversionCategory;
    if (!conversionOptions[cat]) {
        throw new Error(`Invalid conversion category: ${category}`);
    }

    if (cat === 'temperature') {
        return convertTemperature(value, sourceUnit, targetUnit);
    }

    const units = conversionOptions[cat].units as Record<string, BaseUnitData>;
    
    const source = units[sourceUnit.toLowerCase()];
    const target = units[targetUnit.toLowerCase()];

    if (!source || !target) {
        throw new Error(`Invalid unit provided for ${category}. Source: ${sourceUnit}, Target: ${targetUnit}`);
    }

    const valueInBase = value * source.factor;
    return valueInBase / target.factor;
}

function convertTemperature(value: number, from: string, to: string): number {
  from = from.toLowerCase();
  to = to.toLowerCase();
  let celsius: number;

  switch (from) {
    case 'celsius':
      celsius = value;
      break;
    case 'fahrenheit':
      celsius = (value - 32) * 5 / 9;
      break;
    case 'kelvin':
      celsius = value - 273.15;
      break;
    default:
      throw new Error(`Invalid source temperature unit: ${from}`);
  }

  switch (to) {
    case 'celsius':
      return celsius;
    case 'fahrenheit':
      return (celsius * 9 / 5) + 32;
    case 'kelvin':
      return celsius + 273.15;
    default:
      throw new Error(`Invalid target temperature unit: ${to}`);
  }
}
