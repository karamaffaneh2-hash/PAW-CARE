import { useEffect, useRef, useState } from "react";
import { usePets } from "@/hooks/use-cats";
import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { Pet, Reminder } from "@shared/schema";

const soundUrls: Record<string, string> = {
  bells: "https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3",
  whistle: "https://assets.mixkit.co/active_storage/sfx/2861/2861-preview.mp3",
  chime: "https://assets.mixkit.co/active_storage/sfx/2859/2861-preview.mp3", // fallback
  alert: "https://assets.mixkit.co/active_storage/sfx/2866/2866-preview.mp3",
  nature: "https://assets.mixkit.co/active_storage/sfx/2857/2857-preview.mp3",
};

export function ReminderManager() {
  const { data: pets } = usePets();
  const [playedReminders] = useState(new Set<string>());
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const checkReminders = async () => {
      if (!pets) return;

      const now = new Date();
      const currentHour = now.getHours().toString().padStart(2, "0");
      const currentMinute = now.getMinutes().toString().padStart(2, "0");
      const currentTimeStr = `${currentHour}:${currentMinute}`;

      for (const pet of pets) {
        // Fetch reminders for each pet
        const url = buildUrl(api.reminders.list.path, { petId: pet.id });
        try {
          const res = await fetch(url, { credentials: "include" });
          if (res.ok) {
            const reminders: Reminder[] = await res.json();
            
            reminders.forEach(reminder => {
              if (reminder.completed) return;
              
              // Only check daily reminders for now as a simple implementation
              if (reminder.frequency === "daily" && reminder.time === currentTimeStr) {
                const key = `${reminder.id}-${currentTimeStr}`;
                if (!playedReminders.has(key)) {
                  playedReminders.add(key);
                  playSound(reminder.sound || "bells");
                  console.log(`Playing reminder: ${reminder.title} for ${pet.name}`);
                }
              }
            });
          }
        } catch (e) {
          console.error("Error checking reminders", e);
        }
      }
    };

    const playSound = (soundKey: string) => {
      const url = soundUrls[soundKey] || soundUrls.bells;
      if (!audioRef.current) {
        audioRef.current = new Audio(url);
      } else {
        audioRef.current.src = url;
      }
      audioRef.current.play().catch(e => console.log("Audio play blocked by browser", e));
    };

    const interval = setInterval(checkReminders, 10000); // Check every 10s
    return () => clearInterval(interval);
  }, [pets, playedReminders]);

  return null;
}
