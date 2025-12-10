
"use client";

import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ArrowLeftRight } from "lucide-react";

import { conversionOptions, convert, ConversionCategory } from "@/lib/conversions";

export default function ManualConverter() {
  const [category, setCategory] = useState<ConversionCategory>("length");
  const [inputValue, setInputValue] = useState("1");
  const [outputValue, setOutputValue] = useState("");
  const [sourceUnit, setSourceUnit] = useState("meters");
  const [targetUnit, setTargetUnit] = useState("feet");

  const currentOptions = conversionOptions[category];
  const unitKeys = Object.keys(currentOptions.units);

  useEffect(() => {
    // Reset units when category changes
    const newUnitKeys = Object.keys(conversionOptions[category].units);
    setSourceUnit(newUnitKeys[0]);
    setTargetUnit(newUnitKeys[1] || newUnitKeys[0]);
  }, [category]);

  useEffect(() => {
    const value = parseFloat(inputValue);
    if (isNaN(value)) {
      setOutputValue("");
      return;
    }

    try {
      const result = convert({ value, category, sourceUnit, targetUnit });
      setOutputValue(result.toFixed(4));
    } catch (error) {
      console.error(error);
      setOutputValue("Error");
    }
  }, [inputValue, sourceUnit, targetUnit, category]);

  const handleSwap = () => {
    const currentSource = sourceUnit;
    setSourceUnit(targetUnit);
    setTargetUnit(currentSource);
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle>Manual Converter</CardTitle>
        <CardDescription>Select a category and units to start converting.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs
          defaultValue="length"
          className="w-full"
          onValueChange={(value) => setCategory(value as ConversionCategory)}
        >
          <TabsList className="grid w-full grid-cols-3 md:grid-cols-5">
            {Object.entries(conversionOptions).map(([key, { name, icon: Icon }]) => (
              <TabsTrigger key={key} value={key}>
                <Icon className="mr-2 h-4 w-4" />
                {name}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="pt-6">
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
              {/* From */}
              <div className="w-full sm:w-2/5 space-y-2">
                <label className="text-sm font-medium text-muted-foreground">From</label>
                <Input
                  type="number"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="text-lg"
                />
                <Select value={sourceUnit} onValueChange={setSourceUnit}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {unitKeys.map((unitKey) => (
                      <SelectItem key={unitKey} value={unitKey}>
                        {currentOptions.units[unitKey as keyof typeof currentOptions.units].name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Swap Button */}
              <div className="pt-6 sm:pt-0">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleSwap}
                  className="bg-accent text-accent-foreground hover:bg-accent/90"
                  aria-label="Swap units"
                >
                  <ArrowLeftRight className="h-5 w-5" />
                </Button>
              </div>

              {/* To */}
              <div className="w-full sm:w-2/5 space-y-2">
                <label className="text-sm font-medium text-muted-foreground">To</label>
                <Input
                  type="text"
                  value={outputValue}
                  readOnly
                  disabled
                  className="text-lg font-bold text-primary bg-card"
                  aria-live="polite"
                />
                <Select value={targetUnit} onValueChange={setTargetUnit}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {unitKeys.map((unitKey) => (
                      <SelectItem key={unitKey} value={unitKey}>
                        {currentOptions.units[unitKey as keyof typeof currentOptions.units].name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </Tabs>
      </CardContent>
    </Card>
  );
}
