import { useState } from "react";
import { useDailyEntry, useUpsertDailyEntry } from "@/hooks/use-daily";
import { useGenerateAIPlan } from "@/hooks/use-ai";
import { useGoals } from "@/hooks/use-goals";
import { NeonButton } from "@/components/ui/neon-button";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { Loader2, BrainCircuit, Save, Sparkles } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function DailyPlanPage() {
  const [date, setDate] = useState<Date>(new Date());
  const formattedDate = format(date, "yyyy-MM-dd");
  
  const { data: entry, isLoading: isLoadingEntry } = useDailyEntry(formattedDate);
  const { data: goals } = useGoals();
  const { mutate: saveEntry, isPending: isSaving } = useUpsertDailyEntry();
  const { mutate: generatePlan, isPending: isGenerating } = useGenerateAIPlan();
  const { toast } = useToast();

  const [content, setContent] = useState("");
  const [mood, setMood] = useState([5]);
  const [productivity, setProductivity] = useState([5]);

  // Sync state with fetched data
  if (entry && content === "" && !isLoadingEntry) {
    setContent(entry.content || "");
    setMood([entry.mood || 5]);
    setProductivity([entry.productivity || 5]);
  }

  const handleGenerate = () => {
    generatePlan({
      date: formattedDate,
      goals: goals?.map(g => g.title) || [],
      mood: mood[0]
    }, {
      onSuccess: (data) => {
        setContent(prev => prev + "\n\n" + data.plan);
        toast({ title: "Plan Generated", description: "AI has optimized your daily schedule." });
      }
    });
  };

  const handleSave = () => {
    saveEntry({
      date: formattedDate,
      content,
      mood: mood[0],
      productivity: productivity[0]
    }, {
      onSuccess: () => toast({ title: "Entry Saved", description: "Daily ops log updated successfully." })
    });
  };

  return (
    <div className="grid lg:grid-cols-3 gap-8 h-[calc(100vh-8rem)]">
      {/* Sidebar: Calendar & Metrics */}
      <div className="space-y-6">
        <div className="p-4 rounded-2xl glass-panel border border-white/5">
          <Calendar
            mode="single"
            selected={date}
            onSelect={(d) => d && setDate(d)}
            className="rounded-md"
          />
        </div>

        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }}
          className="p-6 rounded-2xl glass-panel border border-white/5 space-y-6"
        >
          <h3 className="font-display font-bold text-lg">DAILY METRICS</h3>
          
          <div className="space-y-3">
            <div className="flex justify-between text-xs font-mono uppercase text-muted-foreground">
              <span>Mood</span>
              <span>{mood[0]}/10</span>
            </div>
            <Slider 
              value={mood} 
              onValueChange={setMood} 
              max={10} 
              step={1} 
              className="py-2"
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between text-xs font-mono uppercase text-muted-foreground">
              <span>Productivity</span>
              <span>{productivity[0]}/10</span>
            </div>
            <Slider 
              value={productivity} 
              onValueChange={setProductivity} 
              max={10} 
              step={1} 
              className="py-2"
            />
          </div>
        </motion.div>
      </div>

      {/* Main Content: Editor */}
      <div className="lg:col-span-2 flex flex-col h-full rounded-2xl glass-panel border border-white/5 overflow-hidden">
        <div className="p-4 border-b border-white/5 flex justify-between items-center bg-black/20">
          <div>
            <h2 className="text-xl font-display font-bold flex items-center gap-2">
              <span className="text-primary">{format(date, "MMMM do")}</span>
              PROTOCOL
            </h2>
          </div>
          <div className="flex gap-2">
            <NeonButton 
              variant="secondary" 
              size="sm" 
              onClick={handleGenerate}
              isLoading={isGenerating}
              className="h-8 px-4 text-xs"
            >
              <BrainCircuit className="w-3 h-3 mr-2" />
              AI Optimize
            </NeonButton>
            <NeonButton 
              size="sm" 
              onClick={handleSave}
              isLoading={isSaving}
              className="h-8 px-4 text-xs"
            >
              <Save className="w-3 h-3 mr-2" />
              Save Log
            </NeonButton>
          </div>
        </div>

        <div className="flex-1 p-0 relative">
          {isLoadingEntry ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
          ) : (
            <Textarea 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Initialize daily operational log... or use AI to generate a plan based on your goals."
              className="w-full h-full resize-none bg-transparent border-0 p-6 focus-visible:ring-0 font-mono text-sm leading-relaxed"
            />
          )}
          
          {content === "" && !isLoadingEntry && (
            <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center text-muted-foreground/30">
              <Sparkles className="w-16 h-16 mb-4" />
              <p className="font-display text-lg">READY FOR INPUT</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
