import { useEffect } from "react";
import { useParams, Link, useLocation } from "wouter";
import { usePet, useDeleteCat } from "@/hooks/use-cats";
import { Layout } from "@/components/Layout";
import { ReminderList } from "@/components/ReminderList";
import { FoodCalculator } from "@/components/FoodCalculator";
import { AIChat } from "@/components/AIChat";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, 
  Settings, 
  Trash2, 
  Plus,
  Weight, 
  CalendarHeart,
  Activity,
  Cat, Dog, Bird, Mouse, Turtle
} from "lucide-react";
import { motion } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const petIcons: Record<string, any> = {
  cat: Cat,
  dog: Dog,
  bird: Bird,
  hamster: Mouse,
  turtle: Turtle,
};

export default function PetDashboard() {
  const { id } = useParams();
  const petId = Number(id);
  const { data: pet, isLoading } = usePet(petId);
  const deleteMutation = useDeleteCat();
  const [, setLocation] = useLocation();

  const handleDelete = async () => {
    await deleteMutation.mutateAsync(petId);
    setLocation("/");
  };

  if (isLoading) return <LoadingScreen />;
  if (!pet) return <div className="p-8 text-center">Pet not found</div>;

  const PetIcon = petIcons[pet.type] || Cat;

  return (
    <Layout>
      {/* Custom Header with Gradient Background */}
      <div className="bg-gradient-to-b from-primary/10 to-transparent pb-6 pt-12 px-6">
        <div className="flex justify-between items-center mb-6">
          <Link href="/">
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-white/50 -ml-2">
              <ArrowLeft className="w-6 h-6 text-foreground" />
            </Button>
          </Link>
          
          <div className="flex gap-2">
            <FoodCalculator petWeight={pet.weight} petName={pet.name} petType={pet.type} />
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full hover:bg-white/50">
                  <Settings className="w-5 h-5 text-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 rounded-2xl p-2">
                <Link href={`/cat/${pet.id}/edit`}>
                  <DropdownMenuItem className="rounded-xl cursor-pointer font-medium p-2.5">
                    <Settings className="w-4 h-4 mr-2" />
                    Edit Profile
                  </DropdownMenuItem>
                </Link>
                
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <DropdownMenuItem 
                      className="rounded-xl cursor-pointer font-medium p-2.5 text-destructive focus:text-destructive focus:bg-destructive/10"
                      onSelect={(e) => e.preventDefault()}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete Pet
                    </DropdownMenuItem>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="rounded-3xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete {pet.name}'s profile and all reminders.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-full border-0 bg-neutral-100 font-bold">Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete} className="rounded-full bg-destructive text-white font-bold hover:bg-destructive/90">Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="flex flex-col items-center text-center">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-24 h-24 bg-white rounded-full shadow-xl shadow-primary/20 flex items-center justify-center mb-4 border-4 border-white"
          >
            <PetIcon className="w-12 h-12 text-primary" />
          </motion.div>
          
          <h1 className="text-3xl font-display font-black text-foreground mb-1">{pet.name}</h1>
          <p className="text-sm font-medium text-muted-foreground mb-6">
            {pet.breed || pet.type.charAt(0).toUpperCase() + pet.type.slice(1)} • {pet.age} months old
          </p>

          <div className="grid grid-cols-2 gap-4 w-full max-w-xs">
            <div className="bg-white p-3 rounded-2xl shadow-sm border border-neutral-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center">
                <Weight className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wide">Weight</p>
                <p className="text-lg font-bold">{pet.weight} kg</p>
              </div>
            </div>
            
            <div className="bg-white p-3 rounded-2xl shadow-sm border border-neutral-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wide">Status</p>
                <p className="text-lg font-bold">Healthy</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 mt-6 pb-24">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-display font-bold text-foreground flex items-center gap-2">
            <CalendarHeart className="w-5 h-5 text-primary" />
            Reminders
          </h3>
          <Link href={`/cat/${pet.id}/add-reminder`}>
            <Button size="sm" className="rounded-full h-8 text-xs font-bold bg-primary hover:bg-primary/90">
              <Plus className="w-3.5 h-3.5 mr-1" />
              Add
            </Button>
          </Link>
        </div>

        <ReminderList petId={petId} />
      </div>
      <AIChat petContext={{
        type: pet.type,
        name: pet.name,
        age: pet.age,
        weight: pet.weight,
        breed: pet.breed || undefined
      }} />
    </Layout>
  );
}

function LoadingScreen() {
  return (
    <Layout showNav={false}>
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="w-16 h-16 bg-primary/10 rounded-full animate-pulse mb-4" />
        <p className="text-sm font-bold text-muted-foreground">Loading...</p>
      </div>
    </Layout>
  );
}
