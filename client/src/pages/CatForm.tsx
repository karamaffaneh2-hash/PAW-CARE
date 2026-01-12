import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertCatSchema } from "@shared/schema";
import { useCreateCat, useUpdateCat, useCat } from "@/hooks/use-cats";
import { useLocation, useParams } from "wouter";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ArrowLeft, Loader2 } from "lucide-react";

// Schema for frontend form validation
const formSchema = insertCatSchema.omit({ sessionId: true }).extend({
  age: z.coerce.number().min(0, "Age must be a positive number"),
  weight: z.string().min(1, "Weight is required"), // Keep as string for better input handling, but validate not empty
});

export default function CatForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const catId = Number(id);
  const [, setLocation] = useLocation();

  // If editing, fetch existing data
  const { data: cat } = useCat(isEdit ? catId : 0);
  
  const createMutation = useCreateCat();
  const updateMutation = useUpdateCat();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      age: undefined,
      weight: "",
      breed: "",
      image: "",
    },
    // Reset form when data loads (for edit mode)
    values: cat ? {
      name: cat.name,
      age: cat.age,
      weight: cat.weight,
      breed: cat.breed || "",
      image: cat.image || "",
    } : undefined
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({ id: catId, ...data });
      } else {
        await createMutation.mutateAsync(data);
      }
      setLocation(isEdit ? `/cat/${catId}` : "/");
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
          {isEdit ? "Edit Profile" : "New Cat"}
        </h1>
        <p className="text-muted-foreground">
          {isEdit ? "Update your cat's details below." : "Tell us about your furry friend."}
        </p>
      </div>

      <div className="px-6 pb-12">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
