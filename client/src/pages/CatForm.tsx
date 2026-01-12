import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertPetSchema } from "@shared/schema";
import { useCreatePet, useUpdatePet, usePet } from "@/hooks/use-cats";
import { useLocation, useParams } from "wouter";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ArrowLeft, Loader2, Cat, Dog, Bird, Mouse, Turtle } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

// Schema for frontend form validation
const formSchema = insertPetSchema.omit({ sessionId: true }).extend({
  age: z.coerce.number().min(0, "Age must be a positive number"),
  weight: z.string().min(1, "Weight is required"), // Keep as string for better input handling, but validate not empty
});

const petTypes = [
  { id: "cat", label: "Cat", icon: Cat, color: "bg-orange-500" },
  { id: "dog", label: "Dog", icon: Dog, color: "bg-blue-500" },
  { id: "bird", label: "Bird", icon: Bird, color: "bg-emerald-500" },
  { id: "hamster", label: "Hamster", icon: Mouse, color: "bg-purple-500" },
  { id: "turtle", label: "Turtle", icon: Turtle, color: "bg-teal-500" },
];

export default function PetForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const petId = Number(id);
  const [, setLocation] = useLocation();

  // If editing, fetch existing data
  const { data: pet } = usePet(isEdit ? petId : 0);
  
  const createMutation = useCreatePet();
  const updateMutation = useUpdatePet();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      type: "cat",
      age: undefined,
      weight: "",
      breed: "",
      image: "",
    },
    // Reset form when data loads (for edit mode)
    values: pet ? {
      name: pet.name,
      type: pet.type,
      age: pet.age,
      weight: pet.weight,
      breed: pet.breed || "",
      image: pet.image || "",
    } : undefined
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({ id: petId, ...data });
      } else {
        await createMutation.mutateAsync(data);
      }
      setLocation(isEdit ? `/cat/${petId}` : "/");
    } catch (error) {
      console.error(error);
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <Layout showNav={false}>
      <div className="px-6 pt-8 pb-4">
        <Button 
          variant="ghost" 
          size="icon" 
          className="rounded-full -ml-2 mb-4 hover:bg-neutral-100"
          onClick={() => window.history.back()}
        >
          <ArrowLeft className="w-6 h-6" />
        </Button>
        
        <h1 className="text-3xl font-display font-black text-foreground mb-2">
          {isEdit ? "Edit Profile" : "New Pet"}
        </h1>
        <p className="text-muted-foreground">
          {isEdit ? "Update your pet's details below." : "Tell us about your furry friend."}
        </p>
      </div>

      <div className="px-6 pb-12">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            
            {/* Pet Type Selection Wheel */}
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pet Type</FormLabel>
                  <div className="flex gap-3 overflow-x-auto pb-4 pt-2 -mx-2 px-2 no-scrollbar">
                    {petTypes.map((type) => {
                      const Icon = type.icon;
                      const isSelected = field.value === type.id;
                      return (
                        <button
                          key={type.id}
                          type="button"
                          onClick={() => field.onChange(type.id)}
                          className={cn(
                            "flex-shrink-0 flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all min-w-[80px]",
                            isSelected 
                              ? "border-primary bg-primary/5 shadow-md scale-105" 
                              : "border-neutral-100 bg-white opacity-60 hover:opacity-100"
                          )}
                        >
                          <div className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center text-white",
                            isSelected ? type.color : "bg-neutral-200"
                          )}>
                            <Icon className="w-6 h-6" />
                          </div>
                          <span className={cn(
                            "text-xs font-bold",
                            isSelected ? "text-primary" : "text-muted-foreground"
                          )}>
                            {type.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Whiskers" className="h-12 rounded-xl bg-neutral-50 border-transparent focus:bg-white focus:border-primary/50 text-lg" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age (months)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="24" className="h-12 rounded-xl bg-neutral-50 border-transparent focus:bg-white focus:border-primary/50 text-lg" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="weight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Weight (kg)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.1" placeholder="4.5" className="h-12 rounded-xl bg-neutral-50 border-transparent focus:bg-white focus:border-primary/50 text-lg" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="breed"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Breed (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Siamese" className="h-12 rounded-xl bg-neutral-50 border-transparent focus:bg-white focus:border-primary/50 text-lg" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button 
              type="submit" 
              className="w-full h-14 rounded-xl text-lg font-bold shadow-lg shadow-primary/20" 
              disabled={isLoading}
            >
              {isLoading && <Loader2 className="w-5 h-5 mr-2 animate-spin" />}
              {isEdit ? "Save Changes" : "Create Profile"}
            </Button>
          </form>
        </Form>
      </div>
    </Layout>
  );
}
