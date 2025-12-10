'use server';

/**
 * @fileOverview This file defines a Genkit flow for identifying the type of unit conversion required based on user input.
 *
 * - unitLookupTool - A function that takes a text description of the desired unit conversion and returns the identified conversion type.
 * - UnitLookupToolInput - The input type for the unitLookupTool function.
 * - UnitLookupToolOutput - The return type for the unitLookupTool function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const UnitLookupToolInputSchema = z.object({
  query: z.string().describe('A description of the unit conversion to perform.'),
});
export type UnitLookupToolInput = z.infer<typeof UnitLookupToolInputSchema>;

const UnitLookupToolOutputSchema = z.object({
  conversionType: z
    .string()
    .describe(
      'The type of unit conversion to perform (e.g., length, weight, temperature, volume, currency).' // Changed from string to enum
    ),
  sourceUnit: z.string().describe('The original unit.'),
  targetUnit: z.string().describe('The target unit.'),
});
export type UnitLookupToolOutput = z.infer<typeof UnitLookupToolOutputSchema>;

export async function unitLookupTool(input: UnitLookupToolInput): Promise<UnitLookupToolOutput> {
  return unitLookupToolFlow(input);
}

const unitLookupToolPrompt = ai.definePrompt({
  name: 'unitLookupToolPrompt',
  input: {schema: UnitLookupToolInputSchema},
  output: {schema: UnitLookupToolOutputSchema},
  prompt: `You are a unit conversion expert. Given the user's query, identify the type of unit conversion, the source unit, and the target unit. Return the information as a JSON object.

Query: {{{query}}}

Consider the following:
- conversionType can be length, weight, temperature, volume, or currency
- sourceUnit is the unit to convert FROM (e.g. meters)
- targetUnit is the unit to convert TO (e.g. feet)

Make sure the output is valid JSON that matches the schema.  If the query cannot be parsed, set all fields to null.
`, // Added instructions for invalid queries
});

const unitLookupToolFlow = ai.defineFlow(
  {
    name: 'unitLookupToolFlow',
    inputSchema: UnitLookupToolInputSchema,
    outputSchema: UnitLookupToolOutputSchema,
  },
  async input => {
    const {output} = await unitLookupToolPrompt(input);
    return output!;
  }
);
