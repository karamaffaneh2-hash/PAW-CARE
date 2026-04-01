import { Layout } from "@/components/Layout";
import { usePets } from "@/hooks/use-cats";
import { AIChat } from "@/components/AIChat";
import { Link } from "wouter";
import { Plus, ArrowRight, Cat, Dog, Bird, Mouse, Turtle, Heart, ShoppingBag, Sparkles } from "lucide-react";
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
      {/* Jordan Store Brand Header */}
      <div className="bg-gradient-to-br from-primary to-primary/80 text-white px-6 pt-14 pb-8">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 mb-1"
        >
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
            <ShoppingBag className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/70">Welcome to</p>
            <h1 className="text-2xl font-display font-black leading-tight">Jordan Store</h1>
          </div>
        </motion.div>
        <p className="text-sm text-white/70 mt-2 font-medium">Your trusted pet care companion</p>

        {/* Quick action strip */}
        <div className="flex gap-3 mt-5">
          <Link href="/shop">
            <div className="flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-2xl px-4 py-2.5 hover:bg-white/25 transition-colors">
              <ShoppingBag className="w-4 h-4" />
              <span className="text-sm font-bold">Shop Now</span>
            </div>
          </Link>
          <Link href="/stickers">
            <div className="flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-2xl px-4 py-2.5 hover:bg-white/25 transition-colors">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-bold">Stickers</span>
            </div>
          </Link>
        </div>
      </div>

      {/* My Pets Section */}
      <div className="px-6 pt-6 pb-3 flex items-center justify-between">
        <h2 className="text-xl font-display font-black text-foreground">My Pets</h2>
        <Link href="/add-cat">
          <Button size="icon" variant="ghost" className="text-primary hover:bg-primary/10 rounded-full">
            <Plus className="w-6 h-6" />
          </Button>
        </Link>
      </div>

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
        data-testid={`card-pet-${pet.id}`}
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

        <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-gradient-to-br from-primary/5 to-secondary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors" />
      </motion.div>
    </Link>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center px-4">
      <div className="w-28 h-28 bg-primary/5 rounded-full flex items-center justify-center mb-5">
        <Heart className="w-14 h-14 text-primary/40" />
      </div>
      <h2 className="text-2xl font-display font-bold text-foreground mb-2">No pets yet?</h2>
      <p className="text-muted-foreground mb-8 max-w-[250px]">
        Add your furry friend and start shopping at Jordan Store for everything they need.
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
