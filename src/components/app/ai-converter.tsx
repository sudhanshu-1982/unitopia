
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Wand2 } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { getConversionDetails } from "@/app/actions";
import { convert, conversionOptions } from "@/lib/conversions";
import type { UnitLookupToolOutput } from "@/ai/flows/unit-lookup-tool";

const formSchema = z.object({
  query: z.string().min(3, { message: "Query must be at least 3 characters long." }),
});

type AiResult = (UnitLookupToolOutput & { value?: number | null; }) | null;

export default function AiConverter() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiResult>(null);
  const [convertedValue, setConvertedValue] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      query: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    setResult(null);
    setConvertedValue(null);

    const actionResult = await getConversionDetails(values.query);

    if (actionResult.error) {
      setError(actionResult.error);
    } else {
      setResult(actionResult);
      if (actionResult.value != null) {
        try {
          const conversionResult = convert({
            value: actionResult.value,
            category: actionResult.conversionType.toLowerCase(),
            sourceUnit: actionResult.sourceUnit.toLowerCase(),
            targetUnit: actionResult.targetUnit.toLowerCase(),
          });
          setConvertedValue(conversionResult.toFixed(4));
        } catch (e) {
          if (e instanceof Error) {
            setError(e.message);
          } else {
            setError("An unknown error occurred during conversion.");
          }
        }
      } else {
        setError("Could not extract a number from your query. Please include a value to convert.");
      }
    }

    setIsLoading(false);
  }

  const categoryName = result?.conversionType ? conversionOptions[result.conversionType.toLowerCase() as keyof typeof conversionOptions]?.name : null;

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle>AI Assistant</CardTitle>
        <CardDescription>
          Type your conversion query in plain English. For example: "convert 10 kg to lbs".
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-start space-x-2">
            <FormField
              control={form.control}
              name="query"
              render={({ field }) => (
                <FormItem className="flex-grow">
                  <FormControl>
                    <Input placeholder="e.g., 2.5 miles to kilometers" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="h-4 w-4" />
              )}
              <span className="sr-only">Convert</span>
            </Button>
          </form>
        </Form>

        {isLoading && (
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-12 w-full" />
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {result && !error && (
          <Card className="bg-secondary/50">
            <CardContent className="p-4 space-y-2">
              <div className="text-sm text-muted-foreground">AI understands this as:</div>
              <p className="font-semibold text-primary">
                {result.value ?? ''} {result.sourceUnit} to {result.targetUnit} ({categoryName})
              </p>
              {convertedValue !== null ? (
                <div className="pt-2">
                  <div className="text-sm text-muted-foreground">Result:</div>
                  <p className="text-2xl font-bold font-headline text-primary">
                    {convertedValue} <span className="text-lg font-medium">{result.targetUnit}</span>
                  </p>
                </div>
              ) : (
                 result.value === null && <p className="text-sm text-destructive">Couldn't find a number to convert in your query.</p>
              )}
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  );
}
