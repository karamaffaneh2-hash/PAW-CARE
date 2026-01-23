import { Layout, PageHeader } from "@/components/Layout";
import { usePets } from "@/hooks/use-cats";
import { AIChat } from "@/components/AIChat";
import { Link } from "wouter";
import { Plus, ArrowRight, Cat, Dog, Bird, Mouse, Turtle, Heart } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

const petIcons: Record<string, any> = {
  cat: Cat,
  dog: Dog,
  bird: Bird,
  hamster: Mouse,
  turtle: Turtle,
};

export default function Home() {
  const { data: pets, isLoading } = usePets();

  return (
    <Layout>
      <PageHeader 
        title="My Pets" 
        action={
          <Link href="/add-cat">
            <Button size="icon" variant="ghost" className="text-primary hover:bg-primary/10 rounded-full">
              <Plus className="w-6 h-6" />
            </Button>
          </Link>
        }
      />
      
      <div className="px-6 pb-24">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2].map(i => (
              <div key={i} className="h-40 bg-neutral-100 rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : !pets || pets.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-5">
            {pets.map((pet, idx) => (
              <PetCard key={pet.id} pet={pet} index={idx} />
            ))}
          </div>
        )}
      </div>
      <AIChat />
    </Layout>
  );
}

function PetCard({ pet, index }: { pet: any, index: number }) {
  const Icon = petIcons[pet.type] || Cat;
  
  return (
    <Link href={`/cat/${pet.id}`}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
        className="group relative overflow-hidden bg-white border border-neutral-100 rounded-3xl p-6 shadow-xl shadow-neutral-200/40 hover:shadow-2xl hover:shadow-primary/10 hover:border-primary/20 transition-all duration-300 active:scale-[0.98]"
      >
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-display font-black text-foreground">{pet.name}</h2>
              {pet.breed && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-2 py-0.5 bg-neutral-100 rounded-full">
                  {pet.breed}
                </span>
              )}
            </div>
            <p className="text-sm font-medium text-muted-foreground">
              {pet.age} months old • {pet.weight} kg
            </p>
          </div>
          
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
            <Icon className="w-6 h-6" />
          </div>
        </div>

        <div className="mt-6 flex items-center gap-2 text-xs font-bold text-primary">
          <span>View Profile</span>
          <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
        </div>

        {/* Decorative background circle */}
        <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-gradient-to-br from-primary/5 to-secondary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors" />
      </motion.div>
    </Link>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-4">
      <div className="w-32 h-32 bg-primary/5 rounded-full flex items-center justify-center mb-6">
        <Heart className="w-16 h-16 text-primary/40" />
      </div>
      <h2 className="text-2xl font-display font-bold text-foreground mb-2">No pets yet?</h2>
      <p className="text-muted-foreground mb-8 max-w-[250px]">
        Add your furry friend to start tracking their health and schedule.
      </p>
      
      <Link href="/add-cat">
        <Button size="lg" className="rounded-full px-8 bg-primary hover:bg-primary/90 text-white font-bold shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-1 transition-all">
          <Plus className="w-5 h-5 mr-2" />
          Add First Pet
        </Button>
      </Link>
    </div>
  );
}
