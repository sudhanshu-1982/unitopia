import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ManualConverter from "@/components/app/manual-converter";
import AiConverter from "@/components/app/ai-converter";
import { Bot, SlidersHorizontal } from "lucide-react";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center p-4 sm:p-8 md:p-12 font-sans">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-5xl font-bold font-headline text-primary tracking-tight">
            Unitopia
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Your friendly neighborhood unit converter.
          </p>
        </header>

        <Tabs defaultValue="manual" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-secondary/80">
            <TabsTrigger value="manual">
              <SlidersHorizontal className="mr-2 h-4 w-4" />
              Manual Converter
            </TabsTrigger>
            <TabsTrigger value="ai">
              <Bot className="mr-2 h-4 w-4" />
              AI Assistant
            </TabsTrigger>
          </TabsList>
          <TabsContent value="manual">
            <ManualConverter />
          </TabsContent>
          <TabsContent value="ai">
            <AiConverter />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
