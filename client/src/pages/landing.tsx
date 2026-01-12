import { NeonButton } from "@/components/ui/neon-button";
import { motion } from "framer-motion";
import { BrainCircuit, Target, LineChart, ShieldCheck } from "lucide-react";

export default function LandingPage() {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] -z-10 mix-blend-screen" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-secondary/20 rounded-full blur-[120px] -z-10 mix-blend-screen" />

      {/* Navigation */}
      <nav className="border-b border-white/5 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-8 h-8 text-primary" />
            <span className="text-2xl font-display font-bold tracking-widest text-foreground">
              LIFE<span className="text-primary">OS</span>
            </span>
          </div>
          <a href="/api/login">
            <NeonButton variant="primary">Initialize System</NeonButton>
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-8"
          >
            <motion.div variants={item} className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-mono tracking-wide">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              SYSTEM ONLINE v2.0
            </motion.div>
            
            <motion.h1 variants={item} className="text-6xl md:text-8xl font-display font-bold leading-tight">
              DESIGN YOUR <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-cyan-400 to-secondary">FUTURE SELF</span>
            </motion.h1>
            
            <motion.p variants={item} className="text-xl text-muted-foreground max-w-lg leading-relaxed">
              The advanced operating system for human potential. Integrate career, health, and finance into one AI-driven dashboard.
            </motion.p>
            
            <motion.div variants={item} className="flex flex-wrap gap-4">
              <a href="/api/login">
                <NeonButton className="h-12 px-8 text-lg">
                  Access Dashboard
                </NeonButton>
              </a>
              <NeonButton variant="outline" className="h-12 px-8 text-lg">
                View Protocol
              </NeonButton>
            </motion.div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative"
          >
            {/* Abstract UI representation */}
            <div className="aspect-square rounded-2xl bg-card/50 backdrop-blur-xl border border-white/10 shadow-2xl p-8 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent pointer-events-none" />
              
              {/* Floating Cards */}
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ x: 50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.5 + (i * 0.2) }}
                    className="p-4 rounded-xl border border-white/5 bg-background/50 backdrop-blur flex items-center justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                        <Target className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="h-2 w-24 bg-white/20 rounded mb-2" />
                        <div className="h-2 w-16 bg-white/10 rounded" />
                      </div>
                    </div>
                    <div className="text-primary font-mono text-xs">98%</div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-background/50 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={BrainCircuit}
              title="AI Neural Planner"
              desc="Generative daily schedules optimized for your biorhythms and long-term objectives."
            />
            <FeatureCard 
              icon={Target}
              title="Goal Architecture"
              desc="Break down massive ambitions into atomic, actionable steps with progress tracking."
            />
            <FeatureCard 
              icon={LineChart}
              title="Metric Analytics"
              desc="Visualize your growth trajectory with beautiful, real-time data visualization."
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, desc }: { icon: any, title: string, desc: string }) {
  return (
    <div className="p-8 rounded-2xl bg-card/30 border border-white/5 hover:border-primary/50 transition-colors group">
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">
        {desc}
      </p>
    </div>
  );
}
