import { useState } from "react";
import { Layout, PageHeader } from "@/components/Layout";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Download, Search, Heart, Copy, Check, Smile, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

// ─── Sticker Data ─────────────────────────────────────────────────────────────

interface Sticker {
  id: string;
  emoji: string;
  label: string;
  description: string;
}

interface StickerPack {
  id: string;
  breed: string;
  description: string;
  color: string;
  gradient: string;
  icon: string;
  stickers: Sticker[];
  tags: string[];
}

const STICKER_PACKS: StickerPack[] = [
  {
    id: "siamese",
    breed: "Siamese",
    description: "Vocal & dramatic blue-eyed beauties",
    color: "text-blue-600",
    gradient: "from-blue-50 to-sky-50",
    icon: "😺",
    tags: ["vocal", "elegant", "chatty"],
    stickers: [
      { id: "s1", emoji: "😸", label: "Chatty Siamese", description: "Meowing loudly" },
      { id: "s2", emoji: "😤", label: "Dramatic Siamese", description: "Very offended" },
      { id: "s3", emoji: "💙", label: "Blue Eyes", description: "Stunning blue gaze" },
      { id: "s4", emoji: "👑", label: "Royal Siamese", description: "Born to be queen" },
      { id: "s5", emoji: "🗣️", label: "Talker", description: "Has opinions. Many." },
      { id: "s6", emoji: "😒", label: "Judging You", description: "Disapproves silently" },
      { id: "s7", emoji: "💅", label: "Diva", description: "Too fabulous for this" },
      { id: "s8", emoji: "🎭", label: "Drama Queen", description: "Life is theatre" },
    ]
  },
  {
    id: "persian",
    breed: "Persian",
    description: "Fluffy royals with grumpy resting faces",
    color: "text-purple-600",
    gradient: "from-purple-50 to-violet-50",
    icon: "🐱",
    tags: ["fluffy", "grumpy", "royal"],
    stickers: [
      { id: "p1", emoji: "😑", label: "Unimpressed", description: "Was not amused" },
      { id: "p2", emoji: "💜", label: "Fluffy Love", description: "Extra fluffy hugs" },
      { id: "p3", emoji: "🛁", label: "Grooming Time", description: "Needs daily brushing" },
      { id: "p4", emoji: "😤", label: "Haughty Persian", description: "Too good for this" },
      { id: "p5", emoji: "🌸", label: "Princesss", description: "Demands to be adored" },
      { id: "p6", emoji: "💤", label: "Nap Expert", description: "Olympic-level sleeping" },
      { id: "p7", emoji: "🧴", label: "Silky Coat", description: "Fluffier than clouds" },
      { id: "p8", emoji: "🍵", label: "Tea Sipper", description: "Sophisticated tastes" },
    ]
  },
  {
    id: "maine-coon",
    breed: "Maine Coon",
    description: "Gentle giants of the cat world",
    color: "text-amber-600",
    gradient: "from-amber-50 to-orange-50",
    icon: "🦁",
    tags: ["big", "gentle", "playful"],
    stickers: [
      { id: "m1", emoji: "🦁", label: "Lion King", description: "Majestic mane goals" },
      { id: "m2", emoji: "💪", label: "Gentle Giant", description: "Big but soft" },
      { id: "m3", emoji: "🐕", label: "Dog-cat", description: "Follows you everywhere" },
      { id: "m4", emoji: "🏔️", label: "Adventurer", description: "Born for the outdoors" },
      { id: "m5", emoji: "🐾", label: "Big Paws", description: "Massive fluffy paws" },
      { id: "m6", emoji: "🌊", label: "Water Lover", description: "Not afraid of water" },
      { id: "m7", emoji: "🎯", label: "Hunter Mode", description: "On the prowl" },
      { id: "m8", emoji: "🤝", label: "Friendly Giant", description: "Loves everyone" },
    ]
  },
  {
    id: "british-shorthair",
    breed: "British Shorthair",
    description: "Chubby cheeked teddy bear cats",
    color: "text-gray-600",
    gradient: "from-gray-50 to-slate-50",
    icon: "🐻",
    tags: ["round", "calm", "independent"],
    stickers: [
      { id: "b1", emoji: "🐻", label: "Teddy Bear", description: "Living stuffed animal" },
      { id: "b2", emoji: "😌", label: "Content BSH", description: "Everything is fine" },
      { id: "b3", emoji: "🫐", label: "Chunky Cheeks", description: "Adorably round" },
      { id: "b4", emoji: "📚", label: "Independent", description: "Doesn't need cuddles" },
      { id: "b5", emoji: "🍩", label: "Chonk", description: "Healthy appetite" },
      { id: "b6", emoji: "🛋️", label: "Couch Potato", description: "Prefers staying in" },
      { id: "b7", emoji: "😎", label: "Cool & Calm", description: "Nothing fazes them" },
      { id: "b8", emoji: "🧸", label: "Snuggle Toy", description: "Perfectly cuddleable" },
    ]
  },
  {
    id: "bengal",
    breed: "Bengal",
    description: "Wild-looking athletic adventurers",
    color: "text-yellow-600",
    gradient: "from-yellow-50 to-amber-50",
    icon: "🐆",
    tags: ["wild", "energetic", "spotted"],
    stickers: [
      { id: "bg1", emoji: "🐆", label: "Wild Child", description: "Leopard at heart" },
      { id: "bg2", emoji: "⚡", label: "Energizer", description: "Never stops moving" },
      { id: "bg3", emoji: "🏃", label: "Zoomies", description: "3am is peak time" },
      { id: "bg4", emoji: "🔥", label: "Fierce Bengal", description: "Don't mess with me" },
      { id: "bg5", emoji: "🌊", label: "Splash!", description: "Enjoys water play" },
      { id: "bg6", emoji: "🎮", label: "Gamer Cat", description: "Loves interactive toys" },
      { id: "bg7", emoji: "🐅", label: "Tiny Tiger", description: "Full of wild energy" },
      { id: "bg8", emoji: "🌿", label: "Jungle Vibes", description: "Born to explore" },
    ]
  },
  {
    id: "scottish-fold",
    breed: "Scottish Fold",
    description: "Adorable folded ears and owl-like faces",
    color: "text-rose-600",
    gradient: "from-rose-50 to-pink-50",
    icon: "🦉",
    tags: ["folded ears", "round face", "gentle"],
    stickers: [
      { id: "sf1", emoji: "🦉", label: "Owl Cat", description: "Wide-eyed wisdom" },
      { id: "sf2", emoji: "🎀", label: "Cutie Fold", description: "Impossibly adorable" },
      { id: "sf3", emoji: "🤔", label: "Deep Thinker", description: "Pondering life" },
      { id: "sf4", emoji: "💗", label: "Sweetness", description: "Pure sugary love" },
      { id: "sf5", emoji: "🛏️", label: "Loaf Mode", description: "Perfect bread loaf" },
      { id: "sf6", emoji: "🥺", label: "Pleading Eyes", description: "Give me treats now" },
      { id: "sf7", emoji: "🎠", label: "Carousel Cat", description: "Goes round and round" },
      { id: "sf8", emoji: "🌈", label: "Happy Fold", description: "Content with life" },
    ]
  },
  {
    id: "ragdoll",
    breed: "Ragdoll",
    description: "Floppy, relaxed blue-eyed cuddle machines",
    color: "text-indigo-600",
    gradient: "from-indigo-50 to-blue-50",
    icon: "🧸",
    tags: ["floppy", "blue eyes", "gentle"],
    stickers: [
      { id: "r1", emoji: "🧸", label: "Floppy Ragdoll", description: "Goes limp in arms" },
      { id: "r2", emoji: "☁️", label: "Cloud Cat", description: "Floats through life" },
      { id: "r3", emoji: "💤", label: "Sleepy Doll", description: "Always snoozing" },
      { id: "r4", emoji: "🥰", label: "Love Bug", description: "Made of pure love" },
      { id: "r5", emoji: "🌊", label: "Go with Flow", description: "Zero stress mode" },
      { id: "r6", emoji: "🫶", label: "Hugger", description: "Loves to be held" },
      { id: "r7", emoji: "💙", label: "Blue Eyed Babe", description: "Stunning blue gaze" },
      { id: "r8", emoji: "🌙", label: "Dreamboat", description: "Perpetually sleepy" },
    ]
  },
  {
    id: "tabby",
    breed: "Tabby",
    description: "Classic striped companions full of personality",
    color: "text-orange-600",
    gradient: "from-orange-50 to-red-50",
    icon: "🐈",
    tags: ["stripes", "common", "clever"],
    stickers: [
      { id: "t1", emoji: "😼", label: "Smug Tabby", description: "Knows everything" },
      { id: "t2", emoji: "🍕", label: "Hungry Tabby", description: "Always wants food" },
      { id: "t3", emoji: "🎲", label: "Mischief", description: "Knocked it off" },
      { id: "t4", emoji: "🧡", label: "Orange Love", description: "Ginger and proud" },
      { id: "t5", emoji: "😹", label: "Laughing", description: "Found it hilarious" },
      { id: "t6", emoji: "🌞", label: "Sunbeam Cat", description: "Chasing warm spots" },
      { id: "t7", emoji: "🎯", label: "Focused", description: "Locked on target" },
      { id: "t8", emoji: "🦎", label: "Hunter", description: "Caught something" },
    ]
  },
];

// ─── Main Component ───────────────────────────────────────────────────────────

export default function Stickers() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPack, setSelectedPack] = useState<StickerPack | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState<string | null>(null);
  const { toast } = useToast();

  const filteredPacks = STICKER_PACKS.filter(pack =>
    !searchQuery ||
    pack.breed.toLowerCase().includes(searchQuery.toLowerCase()) ||
    pack.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const toggleFavorite = (stickerId: string) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(stickerId)) { next.delete(stickerId); } else { next.add(stickerId); }
      return next;
    });
  };

  const copySticker = async (sticker: Sticker) => {
    try {
      await navigator.clipboard.writeText(sticker.emoji);
      setCopied(sticker.id);
      setTimeout(() => setCopied(null), 2000);
      toast({ title: "Copied!", description: `${sticker.emoji} ${sticker.label} copied to clipboard` });
    } catch {
      toast({ title: "Copy failed", description: "Could not copy to clipboard", variant: "destructive" });
    }
  };

  const allFavorites = STICKER_PACKS.flatMap(p => p.stickers).filter(s => favorites.has(s.id));

  return (
    <Layout>
      <PageHeader title="Cat Stickers" />

      <div className="px-6 pb-24">
        {/* Subtitle */}
        <div className="flex items-center gap-2 mb-5">
          <Smile className="w-4 h-4 text-primary" />
          <p className="text-sm text-muted-foreground font-medium">
            {STICKER_PACKS.length} breed packs • {STICKER_PACKS.reduce((s, p) => s + p.stickers.length, 0)} stickers
          </p>
        </div>

        {/* Search */}
        <div className="relative mb-5">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            data-testid="input-sticker-search"
            placeholder="Search breeds or traits..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="pl-10 h-10 rounded-xl bg-neutral-50 border-transparent text-sm"
          />
        </div>

        {/* Favorites strip */}
        <AnimatePresence>
          {allFavorites.length > 0 && !selectedPack && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-6"
            >
              <div className="flex items-center gap-2 mb-3">
                <Heart className="w-4 h-4 text-red-500 fill-red-500" />
                <h2 className="text-sm font-bold text-foreground">Favorites</h2>
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1 pb-2">
                {allFavorites.map(sticker => (
                  <button
                    key={sticker.id}
                    data-testid={`sticker-favorite-${sticker.id}`}
                    onClick={() => copySticker(sticker)}
                    className="flex-shrink-0 w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center text-3xl hover:bg-red-100 transition-colors relative"
                  >
                    {sticker.emoji}
                    {copied === sticker.id && (
                      <div className="absolute inset-0 bg-green-500/90 rounded-2xl flex items-center justify-center">
                        <Check className="w-5 h-5 text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pack detail view */}
        <AnimatePresence mode="wait">
          {selectedPack ? (
            <motion.div
              key="pack-detail"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <button
                onClick={() => setSelectedPack(null)}
                className="flex items-center gap-2 text-sm font-bold text-foreground mb-4 -ml-1"
              >
                ← All Packs
              </button>

              <div className={cn("rounded-3xl p-5 mb-6 bg-gradient-to-br", selectedPack.gradient)}>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-4xl">{selectedPack.icon}</span>
                  <div>
                    <h2 className="font-display font-black text-xl text-foreground">{selectedPack.breed}</h2>
                    <p className="text-sm text-muted-foreground">{selectedPack.description}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {selectedPack.tags.map(tag => (
                    <Badge key={tag} variant="secondary" className="text-[10px] capitalize">{tag}</Badge>
                  ))}
                </div>
              </div>

              <p className="text-xs font-bold text-muted-foreground mb-4 uppercase tracking-wide">
                {selectedPack.stickers.length} stickers • Tap to copy
              </p>

              <div className="grid grid-cols-4 gap-3">
                {selectedPack.stickers.map((sticker, idx) => (
                  <motion.div
                    key={sticker.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.04 }}
                    data-testid={`sticker-${sticker.id}`}
                    className="relative group"
                  >
                    <button
                      onClick={() => copySticker(sticker)}
                      className="w-full aspect-square bg-white rounded-2xl shadow-sm border border-neutral-100 flex items-center justify-center text-4xl hover:scale-110 hover:shadow-md transition-all active:scale-95 relative overflow-hidden"
                    >
                      {sticker.emoji}
                      {copied === sticker.id && (
                        <div className="absolute inset-0 bg-green-500/90 rounded-2xl flex items-center justify-center">
                          <Check className="w-6 h-6 text-white" />
                        </div>
                      )}
                    </button>

                    <button
                      data-testid={`button-fav-${sticker.id}`}
                      onClick={() => toggleFavorite(sticker.id)}
                      className="absolute -top-1.5 -right-1.5 w-6 h-6 bg-white rounded-full shadow-md flex items-center justify-center border border-neutral-100 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Heart className={cn("w-3 h-3", favorites.has(sticker.id) ? "fill-red-500 text-red-500" : "text-neutral-400")} />
                    </button>

                    <p className="text-[10px] font-medium text-center text-muted-foreground mt-1.5 leading-tight line-clamp-1">
                      {sticker.label}
                    </p>
                  </motion.div>
                ))}
              </div>

              <div className="mt-8 bg-neutral-50 rounded-2xl p-4 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-primary flex-shrink-0" />
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Tap any sticker to copy its emoji. Heart to save favorites. Share in messages, social posts, or anywhere you chat!
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div key="pack-list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {filteredPacks.length === 0 ? (
                <div className="text-center py-20 text-muted-foreground">
                  <Smile className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="font-bold">No packs found</p>
                  <p className="text-sm">Try a different search</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredPacks.map((pack, idx) => (
                    <motion.div
                      key={pack.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.06 }}
                      data-testid={`pack-${pack.id}`}
                    >
                      <button
                        onClick={() => setSelectedPack(pack)}
                        className={cn(
                          "w-full text-left rounded-3xl p-5 bg-gradient-to-br hover:shadow-lg transition-all active:scale-[0.98]",
                          pack.gradient
                        )}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-14 h-14 bg-white/70 rounded-2xl shadow-sm flex items-center justify-center text-4xl">
                              {pack.icon}
                            </div>
                            <div>
                              <h3 className="font-display font-black text-lg text-foreground">{pack.breed}</h3>
                              <p className="text-sm text-muted-foreground leading-snug">{pack.description}</p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between">
                          <div className="flex gap-2 overflow-hidden">
                            {pack.stickers.slice(0, 5).map(s => (
                              <span key={s.id} className="text-xl">{s.emoji}</span>
                            ))}
                            <span className="text-sm font-bold text-muted-foreground self-center">+{pack.stickers.length - 5}</span>
                          </div>
                          <Badge variant="secondary" className="text-[10px] font-bold">
                            {pack.stickers.length} stickers
                          </Badge>
                        </div>
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
