import { useReminders, useToggleReminder, useDeleteReminder } from "@/hooks/use-cats";
import { format } from "date-fns";
import { Check, Trash2, Droplets, Utensils, Syringe, Bath, Stethoscope, Clock, Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

interface ReminderListProps {
  catId: number;
}

const icons: Record<string, any> = {
  feeding: Utensils,
  water: Droplets,
  vaccine: Syringe,
  deworming: Syringe,
  bathing: Bath,
  vet: Stethoscope,
  other: Clock
};

const colors: Record<string, string> = {
  feeding: "text-orange-500 bg-orange-50",
  water: "text-blue-500 bg-blue-50",
  vaccine: "text-rose-500 bg-rose-50",
  deworming: "text-purple-500 bg-purple-50",
  bathing: "text-cyan-500 bg-cyan-50",
  vet: "text-emerald-500 bg-emerald-50",
  other: "text-gray-500 bg-gray-50"
};

export function ReminderList({ catId }: ReminderListProps) {
  const { data: reminders, isLoading } = useReminders(catId);
  const toggleMutation = useToggleReminder();
  const deleteMutation = useDeleteReminder();

  if (isLoading) {
    return <div className="space-y-3 mt-4">
      {[1,2,3].map(i => <div key={i} className="h-16 bg-neutral-100 rounded-2xl animate-pulse" />)}
    </div>;
  }

  if (!reminders?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 bg-neutral-50 rounded-full flex items-center justify-center mb-4">
          <Clock className="w-8 h-8 text-neutral-300" />
        </div>
        <h3 className="text-lg font-bold text-neutral-400">No reminders yet</h3>
        <p className="text-sm text-neutral-400 max-w-[200px]">Add tasks like feeding, water, or vet visits to keep track.</p>
      </div>
    );
  }

  // Separate active and completed
  const active = reminders.filter(r => !r.completed);
  const completed = reminders.filter(r => r.completed);

  return (
    <div className="space-y-6 pb-24">
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {active.map((reminder) => (
            <ReminderItem 
              key={reminder.id} 
              reminder={reminder} 
              onToggle={() => toggleMutation.mutate({ id: reminder.id, completed: !reminder.completed, catId })}
              onDelete={() => deleteMutation.mutate({ id: reminder.id, catId })}
            />
          ))}
        </AnimatePresence>
      </div>

      {completed.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider pl-2">Completed</h3>
          <AnimatePresence mode="popLayout">
            {completed.map((reminder) => (
              <ReminderItem 
                key={reminder.id} 
                reminder={reminder} 
                onToggle={() => toggleMutation.mutate({ id: reminder.id, completed: !reminder.completed, catId })}
                onDelete={() => deleteMutation.mutate({ id: reminder.id, catId })}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

function ReminderItem({ reminder, onToggle, onDelete }: { reminder: any, onToggle: () => void, onDelete: () => void }) {
  const Icon = icons[reminder.type] || icons.other;
  const colorClass = colors[reminder.type] || colors.other;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn(
        "group relative flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300 bg-white shadow-sm",
        reminder.completed ? "border-transparent bg-neutral-50/50" : "border-neutral-100 hover:border-primary/20 hover:shadow-md"
      )}
    >
      {/* Checkbox Area */}
      <button
        onClick={onToggle}
        className={cn(
          "flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300",
          reminder.completed 
            ? "bg-green-500 border-green-500" 
            : "border-neutral-200 hover:border-primary"
        )}
      >
        {reminder.completed && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
      </button>

      {/* Content */}
      <div className={cn("flex-1 min-w-0", reminder.completed && "opacity-50")}>
        <div className="flex items-center gap-2 mb-1">
          <div className={cn("p-1.5 rounded-lg", colorClass)}>
            <Icon className="w-3.5 h-3.5" />
          </div>
          <h4 className={cn("font-bold text-sm truncate", reminder.completed && "line-through")}>
            {reminder.title}
          </h4>
        </div>
        
        <div className="flex items-center gap-3 text-xs text-muted-foreground font-medium">
          {reminder.time && (
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {reminder.time}
            </span>
          )}
          {reminder.date && (
            <span className="flex items-center gap-1">
              <CalendarIcon className="w-3 h-3" />
              {format(new Date(reminder.date), "MMM d")}
            </span>
          )}
          <span className="px-1.5 py-0.5 rounded-md bg-neutral-100 text-neutral-500 text-[10px] uppercase">
            {reminder.frequency}
          </span>
        </div>
      </div>

      {/* Delete Action (visible on hover or focus) */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onDelete}
        className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full"
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </motion.div>
  );
}
