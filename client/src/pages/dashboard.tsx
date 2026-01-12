import { useGoals } from "@/hooks/use-goals";
import { useAuth } from "@/hooks/use-auth";
import { NeonButton } from "@/components/ui/neon-button";
import { motion } from "framer-motion";
import { Target, TrendingUp, Zap, Calendar } from "lucide-react";
import { Link } from "wouter";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from "date-fns";

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: goals, isLoading } = useGoals();

  // Mock data for the chart
  const data = [
    { name: 'Mon', productivity: 65, mood: 70 },
    { name: 'Tue', productivity: 75, mood: 60 },
    { name: 'Wed', productivity: 85, mood: 80 },
    { name: 'Thu', productivity: 70, mood: 75 },
    { name: 'Fri', productivity: 90, mood: 85 },
    { name: 'Sat', productivity: 60, mood: 90 },
    { name: 'Sun', productivity: 50, mood: 95 },
  ];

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
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold">
            WELCOME BACK, <span className="text-primary">{user?.firstName?.toUpperCase()}</span>
          </h1>
          <p className="text-muted-foreground font-mono mt-1">
            {format(new Date(), "EEEE, MMMM do, yyyy")} // SYSTEM STATUS: OPTIMAL
          </p>
        </div>
        <Link href="/daily">
          <NeonButton>
            <Zap className="w-4 h-4 mr-2" />
            Initiate Daily Protocol
          </NeonButton>
        </Link>
      </div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <StatCard title="Active Goals" value={goals?.length || 0} icon={Target} color="text-primary" />
        <StatCard title="Completion Rate" value="68%" icon={TrendingUp} color="text-green-400" />
        <StatCard title="Current Streak" value="12 Days" icon={Zap} color="text-yellow-400" />
        <StatCard title="Next Milestone" value="2 Days" icon={Calendar} color="text-purple-400" />
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 p-6 rounded-2xl glass-panel border border-white/5"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold">PERFORMANCE ANALYTICS</h3>
            <div className="flex gap-4 text-xs font-mono">
              <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-primary" /> Productivity</span>
              <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-purple-500" /> Mood</span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorProd" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
                <Area type="monotone" dataKey="productivity" stroke="var(--primary)" fillOpacity={1} fill="url(#colorProd)" strokeWidth={2} />
                <Area type="monotone" dataKey="mood" stroke="#a855f7" fillOpacity={1} fill="url(#colorMood)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="p-6 rounded-2xl glass-panel border border-white/5"
        >
          <h3 className="text-lg font-bold mb-6">PRIORITY OBJECTIVES</h3>
          <div className="space-y-4">
            {isLoading ? (
              <div className="text-muted-foreground text-sm font-mono">Loading telemetry...</div>
            ) : goals?.slice(0, 4).map((goal) => (
              <div key={goal.id} className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/5">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-sm font-medium">{goal.title}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono uppercase border ${
                    goal.category === 'Career' ? 'border-blue-500/30 text-blue-400' :
                    goal.category === 'Health' ? 'border-green-500/30 text-green-400' :
                    goal.category === 'Finance' ? 'border-yellow-500/30 text-yellow-400' :
                    'border-purple-500/30 text-purple-400'
                  }`}>{goal.category}</span>
                </div>
                <div className="w-full bg-black/40 h-1.5 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-primary to-secondary w-[45%]" />
                </div>
              </div>
            ))}
            <Link href="/goals">
              <NeonButton variant="outline" className="w-full mt-4 text-xs">View All Objectives</NeonButton>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }: { title: string, value: string | number, icon: any, color: string }) {
  return (
    <div className="p-6 rounded-2xl glass-panel border border-white/5 relative overflow-hidden group">
      <div className={`absolute top-4 right-4 p-2 rounded-lg bg-white/5 ${color} group-hover:scale-110 transition-transform duration-300`}>
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-muted-foreground text-xs font-mono uppercase tracking-wider mb-1">{title}</p>
      <h3 className="text-3xl font-display font-bold">{value}</h3>
    </div>
  );
}
