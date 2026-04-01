import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { motion, AnimatePresence } from "framer-motion";
import { Layout, PageHeader } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Heart, Share2, Plus, MapPin, Phone, Clock, Trash2, Camera, ImagePlus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AdoptionPost } from "@shared/schema";

// ─── Constants ─────────────────────────────────────────────────────────────

const PET_TYPES = [
  { value: "cat",     label: "Cat",     emoji: "🐱" },
  { value: "dog",     label: "Dog",     emoji: "🐶" },
  { value: "bird",    label: "Bird",    emoji: "🐦" },
  { value: "hamster", label: "Hamster", emoji: "🐹" },
  { value: "turtle",  label: "Turtle",  emoji: "🐢" },
  { value: "rabbit",  label: "Rabbit",  emoji: "🐰" },
  { value: "other",   label: "Other",   emoji: "🐾" },
];

const JORDAN_CITIES = [
  "Amman", "Irbid", "Zarqa", "Aqaba", "Salt",
  "Madaba", "Jerash", "Ajloun", "Karak", "Ma'an",
];

const emojiFor = (type: string) =>
  PET_TYPES.find(p => p.value === type)?.emoji ?? "🐾";

// ─── Form schema ─────────────────────────────────────────────────────────────

const postSchema = z.object({
  posterName:   z.string().min(2, "Name must be at least 2 characters"),
  petName:      z.string().min(1, "Pet name is required"),
  petType:      z.string().min(1, "Select a pet type"),
  breed:        z.string().optional(),
  ageText:      z.string().min(1, "Age is required"),
  location:     z.string().min(1, "Select a city"),
  description:  z.string().min(10, "Write at least 10 characters"),
  contactPhone: z.string().min(7, "Enter a valid phone number"),
  emoji:        z.string().default("🐾"),
  photo:        z.string().optional(),
});

type PostFormValues = z.infer<typeof postSchema>;

// ─── Time formatting ──────────────────────────────────────────────────────────

function timeAgo(dateVal: string | Date | null | undefined): string {
  if (!dateVal) return "";
  const date = typeof dateVal === "string" ? new Date(dateVal) : dateVal;
  const diff = (Date.now() - date.getTime()) / 1000;
  if (diff < 60)    return "just now";
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

// ─── Photo Picker ─────────────────────────────────────────────────────────────

function PhotoPicker({
  value,
  onChange,
}: {
  value?: string;
  onChange: (dataUrl: string | undefined) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = e => onChange(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2">
      {value ? (
        <div className="relative w-full h-44 rounded-2xl overflow-hidden border border-neutral-200">
          <img src={value} alt="Pet photo" className="w-full h-full object-cover" />
          <button
            type="button"
            data-testid="btn-remove-photo"
            onClick={() => onChange(undefined)}
            className="absolute top-2 right-2 w-7 h-7 bg-black/60 rounded-full flex items-center justify-center text-white"
          >
            <X className="w-4 h-4" />
          </button>
          <button
            type="button"
            data-testid="btn-change-photo"
            onClick={() => inputRef.current?.click()}
            className="absolute bottom-2 right-2 flex items-center gap-1.5 bg-black/60 text-white text-xs font-bold px-3 py-1.5 rounded-full"
          >
            <Camera className="w-3.5 h-3.5" />
            Change
          </button>
        </div>
      ) : (
        <button
          type="button"
          data-testid="btn-add-photo"
          onClick={() => inputRef.current?.click()}
          className="w-full h-36 rounded-2xl border-2 border-dashed border-neutral-300 flex flex-col items-center justify-center gap-2 text-muted-foreground hover:border-primary hover:text-primary transition-colors bg-neutral-50"
        >
          <ImagePlus className="w-7 h-7" />
          <span className="text-sm font-bold">Add a photo</span>
          <span className="text-xs">Tap to upload from your device</span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        data-testid="input-photo-file"
        onChange={e => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}

// ─── Adoption Post Card ────────────────────────────────────────────────────────

function AdoptionCard({
  post,
  likedIds,
  onLike,
  onDelete,
  isOwn,
}: {
  post: AdoptionPost;
  likedIds: Set<number>;
  onLike: (id: number) => void;
  onDelete: (id: number) => void;
  isOwn: boolean;
}) {
  const liked = likedIds.has(post.id);
  const [sharing, setSharing] = useState(false);

  const handleShare = async () => {
    const text = `${emojiFor(post.petType)} ${post.petName} is looking for a home!\n📍 ${post.location} | ${post.ageText}\n\n${post.description}\n\nContact: ${post.contactPhone}`;
    if (navigator.share) {
      try { await navigator.share({ title: `Adopt ${post.petName}`, text }); } catch {}
    } else {
      navigator.clipboard.writeText(text);
      setSharing(true);
      setTimeout(() => setSharing(false), 2000);
    }
  };

  return (
    <motion.div
      data-testid={`card-adoption-${post.id}`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-3xl border border-neutral-100 shadow-sm overflow-hidden"
    >
      {/* Photo banner (if provided) */}
      {post.photo && (
        <div className="w-full h-52 bg-neutral-100 overflow-hidden">
          <img
            src={post.photo}
            alt={`Photo of ${post.petName}`}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Header */}
      <div className="flex items-start gap-3 p-4 pb-3">
        {/* Emoji badge — shown when no photo, or always as an overlay icon */}
        {!post.photo && (
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-2xl flex-shrink-0">
            {emojiFor(post.petType)}
          </div>
        )}

        {post.photo && (
          <div className="w-10 h-10 -mt-7 ml-1 rounded-xl bg-white border-2 border-white shadow flex items-center justify-center text-xl flex-shrink-0 z-10 relative">
            {emojiFor(post.petType)}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-foreground text-base leading-tight">{post.petName}</h3>
            <span className="text-[10px] font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-full capitalize">
              {post.petType}
            </span>
          </div>
          {post.breed && (
            <p className="text-xs text-muted-foreground mt-0.5">{post.breed}</p>
          )}
          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />{post.location}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />{post.ageText}
            </span>
          </div>
        </div>

        {isOwn && (
          <button
            data-testid={`btn-delete-post-${post.id}`}
            onClick={() => onDelete(post.id)}
            className="text-muted-foreground hover:text-red-500 transition-colors p-1 flex-shrink-0"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Description */}
      <p className="px-4 pb-3 text-sm text-foreground/80 leading-relaxed">{post.description}</p>

      {/* Contact */}
      <div className="mx-4 mb-3 px-3 py-2 bg-neutral-50 rounded-xl flex items-center gap-2">
        <Phone className="w-3.5 h-3.5 text-primary flex-shrink-0" />
        <span className="text-xs font-bold text-foreground">{post.contactPhone}</span>
        <span className="text-xs text-muted-foreground ml-auto">Posted by {post.posterName}</span>
      </div>

      {/* Footer */}
      <div className="border-t border-neutral-100 px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            data-testid={`btn-like-post-${post.id}`}
            onClick={() => onLike(post.id)}
            className={cn(
              "flex items-center gap-1.5 text-xs font-bold transition-all",
              liked ? "text-red-500" : "text-muted-foreground hover:text-red-400"
            )}
          >
            <Heart className={cn("w-4 h-4 transition-all", liked && "fill-red-500 scale-110")} />
            {post.likes}
          </button>

          <button
            data-testid={`btn-share-post-${post.id}`}
            onClick={handleShare}
            className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors"
          >
            <Share2 className="w-4 h-4" />
            {sharing ? "Copied!" : "Share"}
          </button>
        </div>

        <span className="text-[10px] text-muted-foreground">
          {timeAgo(post.createdAt ?? undefined)}
        </span>
      </div>
    </motion.div>
  );
}

// ─── New Post Sheet ───────────────────────────────────────────────────────────

function NewPostSheet({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { toast } = useToast();

  const form = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      posterName: "", petName: "", petType: "cat", breed: "",
      ageText: "", location: "", description: "", contactPhone: "",
      emoji: "🐾", photo: "",
    },
  });

  const mutation = useMutation({
    mutationFn: (data: PostFormValues) => apiRequest("POST", "/api/adoption", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/adoption"] });
      toast({ title: "Post created!", description: "Your adoption post is now live." });
      form.reset();
      onSuccess();
    },
    onError: () => {
      toast({ title: "Error", description: "Could not create post. Try again.", variant: "destructive" });
    },
  });

  const petType = form.watch("petType");

  const onSubmit = (data: PostFormValues) => {
    mutation.mutate({ ...data, emoji: emojiFor(data.petType) });
  };

  return (
    <Sheet open={open} onOpenChange={v => !v && onClose()}>
      <SheetContent side="bottom" className="rounded-t-3xl max-h-[92vh] overflow-y-auto">
        <SheetHeader className="mb-4">
          <SheetTitle className="font-display font-black text-xl">Post for Adoption</SheetTitle>
          <p className="text-sm text-muted-foreground">Share your pet's story and find them a loving home</p>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pb-8">

            {/* Photo upload */}
            <FormField control={form.control} name="photo" render={({ field }) => (
              <FormItem>
                <FormLabel>Pet Photo <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                <FormControl>
                  <PhotoPicker
                    value={field.value || undefined}
                    onChange={val => field.onChange(val ?? "")}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            {/* Pet type */}
            <FormField control={form.control} name="petType" render={({ field }) => (
              <FormItem>
                <FormLabel>Pet Type</FormLabel>
                <div className="flex flex-wrap gap-2">
                  {PET_TYPES.map(p => (
                    <button
                      key={p.value}
                      type="button"
                      data-testid={`select-type-${p.value}`}
                      onClick={() => field.onChange(p.value)}
                      className={cn(
                        "flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold transition-all",
                        field.value === p.value
                          ? "bg-primary text-white border-primary"
                          : "border-neutral-200 text-muted-foreground"
                      )}
                    >
                      <span>{p.emoji}</span>{p.label}
                    </button>
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )} />

            {/* Pet name + age */}
            <div className="grid grid-cols-2 gap-3">
              <FormField control={form.control} name="petName" render={({ field }) => (
                <FormItem>
                  <FormLabel>Pet Name</FormLabel>
                  <FormControl>
                    <Input data-testid="input-pet-name" placeholder="e.g. Luna" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="ageText" render={({ field }) => (
                <FormItem>
                  <FormLabel>Age</FormLabel>
                  <FormControl>
                    <Input data-testid="input-age" placeholder="e.g. 2 years" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            {/* Breed */}
            <FormField control={form.control} name="breed" render={({ field }) => (
              <FormItem>
                <FormLabel>Breed <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                <FormControl>
                  <Input data-testid="input-breed" placeholder="e.g. Persian, Mixed, Unknown" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            {/* Location */}
            <FormField control={form.control} name="location" render={({ field }) => (
              <FormItem>
                <FormLabel>City</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-location">
                      <SelectValue placeholder="Select city" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {JORDAN_CITIES.map(c => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            {/* Description */}
            <FormField control={form.control} name="description" render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea
                    data-testid="input-description"
                    placeholder="Tell us about their personality, health, why you're rehoming them..."
                    rows={3}
                    className="resize-none"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            {/* Contact + poster */}
            <div className="grid grid-cols-2 gap-3">
              <FormField control={form.control} name="posterName" render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Name</FormLabel>
                  <FormControl>
                    <Input data-testid="input-poster-name" placeholder="Ahmad" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="contactPhone" render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone</FormLabel>
                  <FormControl>
                    <Input data-testid="input-contact-phone" placeholder="+962 7..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <Button
              type="submit"
              data-testid="btn-submit-post"
              className="w-full rounded-full font-bold h-12"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? "Posting..." : `Post ${emojiFor(petType)} for Adoption`}
            </Button>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}

// ─── Main Social Page ─────────────────────────────────────────────────────────

const PET_FILTERS = [
  { value: "all", label: "All", emoji: "🐾" },
  ...PET_TYPES,
];

export default function Social() {
  const [showNewPost, setShowNewPost] = useState(false);
  const [filter, setFilter] = useState("all");
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set());
  const { toast } = useToast();

  const { data: posts = [], isLoading } = useQuery<AdoptionPost[]>({
    queryKey: ["/api/adoption"],
  });

  const likeMutation = useMutation({
    mutationFn: (id: number) => apiRequest("PATCH", `/api/adoption/${id}/like`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/adoption"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/adoption/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/adoption"] });
      toast({ title: "Post removed" });
    },
  });

  const handleLike = (id: number) => {
    if (likedIds.has(id)) return;
    setLikedIds(prev => new Set([...prev, id]));
    likeMutation.mutate(id);
  };

  const filtered = filter === "all" ? posts : posts.filter(p => p.petType === filter);

  return (
    <Layout>
      <PageHeader
        title="Adopt 🐾"
        action={
          <Button
            size="sm"
            data-testid="btn-new-adoption-post"
            onClick={() => setShowNewPost(true)}
            className="rounded-full font-bold gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Post
          </Button>
        }
      />

      {/* Filter pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar px-6 pb-3 -mt-2">
        {PET_FILTERS.map(f => (
          <button
            key={f.value}
            data-testid={`filter-type-${f.value}`}
            onClick={() => setFilter(f.value)}
            className={cn(
              "flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold border transition-all",
              filter === f.value
                ? "bg-primary text-white border-primary shadow-sm"
                : "bg-white text-muted-foreground border-neutral-200"
            )}
          >
            <span>{f.emoji}</span>
            {f.label}
          </button>
        ))}
      </div>

      <div className="px-6 pb-32 space-y-4">
        {isLoading && (
          <div className="space-y-4 pt-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-neutral-100 rounded-3xl h-52 animate-pulse" />
            ))}
          </div>
        )}

        {!isLoading && filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="text-5xl mb-4">🐾</div>
            <h3 className="font-display font-bold text-foreground text-lg mb-1">
              {filter === "all" ? "No adoption posts yet" : `No ${filter}s listed yet`}
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              Be the first to post an animal looking for a loving home!
            </p>
            <Button
              onClick={() => setShowNewPost(true)}
              data-testid="btn-first-post"
              className="rounded-full font-bold"
            >
              <Plus className="w-4 h-4 mr-1" />
              Post for Adoption
            </Button>
          </motion.div>
        )}

        <AnimatePresence>
          {filtered.map(post => (
            <AdoptionCard
              key={post.id}
              post={post}
              likedIds={likedIds}
              onLike={handleLike}
              onDelete={id => deleteMutation.mutate(id)}
              isOwn={false}
            />
          ))}
        </AnimatePresence>
      </div>

      <NewPostSheet
        open={showNewPost}
        onClose={() => setShowNewPost(false)}
        onSuccess={() => setShowNewPost(false)}
      />
    </Layout>
  );
}
