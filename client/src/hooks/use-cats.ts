import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import type { 
  Pet, 
  CreatePetRequest, 
  UpdatePetRequest, 
  Reminder, 
  CreateReminderRequest, 
  UpdateReminderRequest 
} from "@shared/schema";

// --- PETS HOOKS ---

export function usePets() {
  return useQuery({
    queryKey: [api.pets.list.path],
    queryFn: async () => {
      const res = await fetch(api.pets.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch pets");
      return await res.json() as Pet[];
    },
  });
}

// Keep alias for compatibility
export const useCats = usePets;

export function usePet(id: number) {
  return useQuery({
    queryKey: [api.pets.get.path, id],
    enabled: !!id && !isNaN(id),
    queryFn: async () => {
      const url = buildUrl(api.pets.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch pet");
      return await res.json() as Pet;
    },
  });
}

// Keep alias
export const useCat = usePet;

export function useCreatePet() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreatePetRequest) => {
      const res = await fetch(api.pets.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create pet");
      return await res.json() as Pet;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.pets.list.path] });
      toast({ title: "Welcome home!", description: "New pet profile created." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create pet profile.", variant: "destructive" });
    }
  });
}

// Keep alias
export const useCreateCat = useCreatePet;

export function useUpdatePet() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & UpdatePetRequest) => {
      const url = buildUrl(api.pets.update.path, { id });
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update pet");
      return await res.json() as Pet;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.pets.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.pets.get.path, data.id] });
      toast({ title: "Updated!", description: "Pet profile details saved." });
    },
  });
}

// Keep alias
export const useUpdateCat = useUpdatePet;

export function useDeletePet() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.pets.delete.path, { id });
      const res = await fetch(url, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete pet");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.pets.list.path] });
      toast({ title: "Goodbye", description: "Pet profile removed." });
    },
  });
}

// Keep alias
export const useDeleteCat = useDeletePet;

// --- REMINDERS HOOKS ---

export function useReminders(petId: number) {
  return useQuery({
    queryKey: [api.reminders.list.path, petId],
    enabled: !!petId && !isNaN(petId),
    queryFn: async () => {
      const url = buildUrl(api.reminders.list.path, { petId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch reminders");
      return await res.json() as Reminder[];
    },
  });
}

export function useCreateReminder() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ petId, ...data }: CreateReminderRequest) => {
      const url = buildUrl(api.reminders.create.path, { petId });
      
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create reminder");
      return await res.json() as Reminder;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.reminders.list.path, variables.petId] });
      toast({ title: "Reminder set", description: "We'll help you remember!" });
    },
  });
}

export function useToggleReminder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, completed, petId }: { id: number; completed: boolean; petId: number }) => {
      const url = buildUrl(api.reminders.toggleComplete.path, { id });
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to toggle reminder");
      return await res.json() as Reminder;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.reminders.list.path, variables.petId] });
    },
  });
}

export function useDeleteReminder() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, petId }: { id: number; petId: number }) => {
      const url = buildUrl(api.reminders.delete.path, { id });
      const res = await fetch(url, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete reminder");
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.reminders.list.path, variables.petId] });
      toast({ title: "Deleted", description: "Reminder removed." });
    },
  });
}
