import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import type { 
  Cat, 
  CreateCatRequest, 
  UpdateCatRequest, 
  Reminder, 
  CreateReminderRequest, 
  UpdateReminderRequest 
} from "@shared/schema";

// --- CATS HOOKS ---

export function useCats() {
  return useQuery({
    queryKey: [api.cats.list.path],
    queryFn: async () => {
      const res = await fetch(api.cats.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch cats");
      return api.cats.list.responses[200].parse(await res.json());
    },
  });
}

export function useCat(id: number) {
  return useQuery({
    queryKey: [api.cats.get.path, id],
    enabled: !!id && !isNaN(id),
    queryFn: async () => {
      const url = buildUrl(api.cats.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch cat");
      return api.cats.get.responses[200].parse(await res.json());
    },
  });
}

export function useCreateCat() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateCatRequest) => {
      const validated = api.cats.create.input.parse(data);
      const res = await fetch(api.cats.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create cat");
      return api.cats.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.cats.list.path] });
      toast({ title: "Welcome home!", description: "New cat profile created." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create cat profile.", variant: "destructive" });
    }
  });
}

export function useUpdateCat() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & UpdateCatRequest) => {
      const validated = api.cats.update.input.parse(data);
      const url = buildUrl(api.cats.update.path, { id });
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update cat");
      return api.cats.update.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.cats.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.cats.get.path, data.id] });
      toast({ title: "Updated!", description: "Cat profile details saved." });
    },
  });
}

export function useDeleteCat() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.cats.delete.path, { id });
      const res = await fetch(url, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete cat");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.cats.list.path] });
      toast({ title: "Goodbye", description: "Cat profile removed." });
    },
  });
}

// --- REMINDERS HOOKS ---

export function useReminders(catId: number) {
  return useQuery({
    queryKey: [api.reminders.list.path, catId],
    enabled: !!catId && !isNaN(catId),
    queryFn: async () => {
      const url = buildUrl(api.reminders.list.path, { catId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch reminders");
      return api.reminders.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateReminder() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ catId, ...data }: CreateReminderRequest) => {
      // Validate input - exclude catId from schema validation as it's in URL
      const validated = api.reminders.create.input.parse(data);
      const url = buildUrl(api.reminders.create.path, { catId });
      
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create reminder");
      return api.reminders.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.reminders.list.path, variables.catId] });
      toast({ title: "Reminder set", description: "We'll help you remember!" });
    },
  });
}

export function useToggleReminder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, completed, catId }: { id: number; completed: boolean; catId: number }) => {
      const url = buildUrl(api.reminders.toggleComplete.path, { id });
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to toggle reminder");
      return api.reminders.toggleComplete.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      // Invalidate the specific cat's reminders list
      queryClient.invalidateQueries({ queryKey: [api.reminders.list.path, variables.catId] });
    },
  });
}

export function useDeleteReminder() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, catId }: { id: number; catId: number }) => {
      const url = buildUrl(api.reminders.delete.path, { id });
      const res = await fetch(url, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete reminder");
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.reminders.list.path, variables.catId] });
      toast({ title: "Deleted", description: "Reminder removed." });
    },
  });
}
