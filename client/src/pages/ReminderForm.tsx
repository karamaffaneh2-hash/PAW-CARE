import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertReminderSchema } from "@shared/schema";
import { useCreateReminder } from "@/hooks/use-cats";
import { useLocation, useParams } from "wouter";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Loader2, Utensils, Droplets, Syringe, Bath, Stethoscope, Clock, Check, Music } from "lucide-react";
import { cn } from "@/lib/utils";

const sounds = [
  { id: "bells", label: "Bells" },
  { id: "whistle", label: "Whistle" },
  { id: "chime", label: "Chime" },
  { id: "alert", label: "Alert" },
  { id: "nature", label: "Nature" },
];

const formSchema = insertReminderSchema.omit({ petId: true }).extend({
  // Add specific frontend validations if needed
});

const reminderTypes = [
  { id: "feeding", label: "Feeding", icon: Utensils, color: "bg-orange-100 text-orange-600" },
  { id: "water", label: "Water", icon: Droplets, color: "bg-blue-100 text-blue-600" },
  { id: "vaccine", label: "Vaccine", icon: Syringe, color: "bg-rose-100 text-rose-600" },
  { id: "deworming", label: "Deworming", icon: Syringe, color: "bg-purple-100 text-purple-600" },
  { id: "bathing", label: "Bathing", icon: Bath, color: "bg-cyan-100 text-cyan-600" },
  { id: "vet", label: "Vet Visit", icon: Stethoscope, color: "bg-emerald-100 text-emerald-600" },
  { id: "other", label: "Other", icon: Clock, color: "bg-gray-100 text-gray-600" },
];

export default function ReminderForm() {
  const { catId } = useParams();
  const [, setLocation] = useLocation();
  const createMutation = useCreateReminder();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      type: "feeding",
      time: "08:00",
      frequency: "daily",
      completed: false,
      sound: "bells",
    },
  });

  const selectedType = form.watch("type");
  const selectedSound = form.watch("sound");

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      await createMutation.mutateAsync({ petId: Number(catId), ...data });
      setLocation(`/cat/${catId}`);
    } catch (error) {
      console.error(error);
    }
  };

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
        <h1 className="text-3xl font-display font-black text-foreground">Add Reminder</h1>
      </div>

      <div className="px-6 pb-12">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            
            <div className="space-y-3">
              <FormLabel>Type of Task</FormLabel>
              <div className="grid grid-cols-3 gap-3">
                {reminderTypes.map((type) => {
                  const Icon = type.icon;
                  const isSelected = selectedType === type.id;
                  return (
                    <div
                      key={type.id}
                      onClick={() => {
                        form.setValue("type", type.id);
                        // Auto-set title based on type if empty or default
                        if (!form.getValues("title") || reminderTypes.some(t => t.label === form.getValues("title"))) {
                          form.setValue("title", type.label);
                        }
                      }}
                      className={cn(
                        "flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border-2 transition-all cursor-pointer relative",
                        isSelected 
                          ? `border-primary/50 bg-primary/5` 
                          : "border-transparent bg-neutral-50 hover:bg-neutral-100"
                      )}
                    >
                      <div className={cn("p-2 rounded-full", type.color)}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold text-muted-foreground">{type.label}</span>
                      {isSelected && (
                        <div className="absolute top-2 right-2 w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Morning Feeding" className="h-12 rounded-xl bg-neutral-50 border-transparent focus:bg-white focus:border-primary/50 text-lg" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-3">
              <FormLabel>Reminder Sound</FormLabel>
              <div className="flex gap-3 overflow-x-auto pb-4 pt-1 -mx-2 px-2 no-scrollbar">
                {sounds.map((sound) => {
                  const isSelected = selectedSound === sound.id;
                  return (
                    <button
                      key={sound.id}
                      type="button"
                      onClick={() => form.setValue("sound", sound.id)}
                      className={cn(
                        "flex-shrink-0 flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all min-w-[90px]",
                        isSelected 
                          ? "border-primary bg-primary/5 shadow-md scale-105" 
                          : "border-neutral-100 bg-white opacity-60 hover:opacity-100"
                      )}
                    >
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center",
                        isSelected ? "bg-primary text-white" : "bg-neutral-100 text-muted-foreground"
                      )}>
                        <Music className="w-5 h-5" />
                      </div>
                      <span className={cn(
                        "text-xs font-bold",
                        isSelected ? "text-primary" : "text-muted-foreground"
                      )}>
                        {sound.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="time"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Time</FormLabel>
                    <FormControl>
                      <Input type="time" className="h-12 rounded-xl bg-neutral-50 border-transparent focus:bg-white focus:border-primary/50 text-lg" {...field} value={field.value || ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="frequency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Frequency</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value || "daily"}>
                      <FormControl>
                        <SelectTrigger className="h-12 rounded-xl bg-neutral-50 border-transparent focus:bg-white focus:border-primary/50 text-lg">
                          <SelectValue placeholder="Select frequency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="yearly">Yearly</SelectItem>
                        <SelectItem value="once">One-time</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button 
              type="submit" 
              className="w-full h-14 rounded-xl text-lg font-bold shadow-lg shadow-primary/20 mt-4"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending && <Loader2 className="w-5 h-5 mr-2 animate-spin" />}
              Set Reminder
            </Button>
          </form>
        </Form>
      </div>
    </Layout>
  );
}
