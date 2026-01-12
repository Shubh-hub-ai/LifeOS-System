import { useState } from "react";
import { useGoals, useCreateGoal, useDeleteGoal } from "@/hooks/use-goals";
import { NeonButton } from "@/components/ui/neon-button";
import { Plus, Trash2, Calendar, Folder } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";

export default function GoalsPage() {
  const { data: goals, isLoading } = useGoals();
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold text-gradient">GOAL ARCHITECTURE</h1>
          <p className="text-muted-foreground mt-1">Define your long-term objectives and milestones.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <NeonButton>
              <Plus className="w-4 h-4 mr-2" />
              New Objective
            </NeonButton>
          </DialogTrigger>
          <DialogContent className="bg-card border-white/10 backdrop-blur-xl">
            <DialogHeader>
              <DialogTitle className="font-display tracking-widest text-xl">DEFINE NEW OBJECTIVE</DialogTitle>
            </DialogHeader>
            <CreateGoalForm onSuccess={() => setIsOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        <AnimatePresence>
          {isLoading ? (
             <div className="col-span-full text-center py-20 text-muted-foreground font-mono">Loading database...</div>
          ) : goals?.map((goal) => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </AnimatePresence>
        
        {goals?.length === 0 && (
          <div className="col-span-full p-12 rounded-2xl border border-dashed border-white/10 flex flex-col items-center justify-center text-center">
            <Folder className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-xl font-bold mb-2">No Active Objectives</h3>
            <p className="text-muted-foreground mb-6">Initialize your first goal to begin tracking progress.</p>
            <NeonButton onClick={() => setIsOpen(true)}>Create First Goal</NeonButton>
          </div>
        )}
      </div>
    </div>
  );
}

function GoalCard({ goal }: { goal: any }) {
  const { mutate: deleteGoal } = useDeleteGoal();
  const { toast } = useToast();

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this objective?")) {
      deleteGoal(goal.id, {
        onSuccess: () => toast({ title: "Objective Deleted", description: "The goal has been removed from your database." })
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      layout
      className="group relative p-6 rounded-2xl glass-panel border border-white/5 hover:border-primary/50 transition-all duration-300"
    >
      <div className="flex justify-between items-start mb-4">
        <div className={`px-2 py-1 rounded text-xs font-mono font-bold uppercase tracking-wider border ${
           goal.category === 'Career' ? 'border-blue-500/30 bg-blue-500/10 text-blue-400' :
           goal.category === 'Health' ? 'border-green-500/30 bg-green-500/10 text-green-400' :
           goal.category === 'Finance' ? 'border-yellow-500/30 bg-yellow-500/10 text-yellow-400' :
           'border-purple-500/30 bg-purple-500/10 text-purple-400'
        }`}>
          {goal.category}
        </div>
        <button 
          onClick={handleDelete}
          className="text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <h3 className="text-xl font-bold mb-2 font-display">{goal.title}</h3>
      <p className="text-muted-foreground text-sm line-clamp-2 mb-6 h-10">{goal.description}</p>

      <div className="flex items-center text-xs text-muted-foreground font-mono">
        <Calendar className="w-3 h-3 mr-2" />
        Target: {goal.targetDate ? format(new Date(goal.targetDate), "MMM do, yyyy") : "Ongoing"}
      </div>

      <div className="absolute bottom-0 left-0 w-full h-1 bg-white/5">
        <div className="h-full bg-gradient-to-r from-primary to-secondary w-[0%] group-hover:w-full transition-all duration-700" />
      </div>
    </motion.div>
  );
}

function CreateGoalForm({ onSuccess }: { onSuccess: () => void }) {
  const { mutate, isPending } = useCreateGoal();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    mutate({
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      category: formData.get("category") as string,
      targetDate: formData.get("targetDate") ? new Date(formData.get("targetDate") as string) : undefined,
    }, {
      onSuccess: () => {
        toast({ title: "Objective Initialized", description: "New goal added to your architecture." });
        onSuccess();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mt-4">
      <div className="space-y-2">
        <label className="text-xs font-mono uppercase text-muted-foreground">Title</label>
        <Input name="title" required placeholder="e.g. Launch Startup" className="bg-black/20 border-white/10" />
      </div>
      
      <div className="space-y-2">
        <label className="text-xs font-mono uppercase text-muted-foreground">Category</label>
        <Select name="category" required defaultValue="Career">
          <SelectTrigger className="bg-black/20 border-white/10">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Career">Career</SelectItem>
            <SelectItem value="Health">Health</SelectItem>
            <SelectItem value="Finance">Finance</SelectItem>
            <SelectItem value="Skills">Skills</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-mono uppercase text-muted-foreground">Target Date</label>
        <Input name="targetDate" type="date" className="bg-black/20 border-white/10" />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-mono uppercase text-muted-foreground">Description</label>
        <Input name="description" placeholder="Details..." className="bg-black/20 border-white/10" />
      </div>

      <NeonButton type="submit" className="w-full mt-6" isLoading={isPending}>
        Initialize Objective
      </NeonButton>
    </form>
  );
}
