
"use server";

import { unitLookupTool, UnitLookupToolOutput } from "@/ai/flows/unit-lookup-tool";

type ActionResult = UnitLookupToolOutput & {
    error?: string;
    value?: number | null;
};

export async function getConversionDetails(query: string): Promise<ActionResult> {
  if (!query) {
    return { error: "Please enter a query.", conversionType: '', sourceUnit: '', targetUnit: '' };
  }

  try {
    const valueMatch = query.match(/(\d+(\.\d+)?)/);
    const value = valueMatch ? parseFloat(valueMatch[0]) : null;

    const result = await unitLookupTool({ query });

    if (!result.conversionType || !result.sourceUnit || !result.targetUnit) {
        return { error: "Sorry, I couldn't understand that conversion. Please try a different query.", conversionType: '', sourceUnit: '', targetUnit: '' };
    }

    return { ...result, value };
  } catch (error) {
    console.error("Error in getConversionDetails:", error);
    return {
      error: "An unexpected error occurred while processing your request.",
      conversionType: '', sourceUnit: '', targetUnit: ''
    };
  }
}
