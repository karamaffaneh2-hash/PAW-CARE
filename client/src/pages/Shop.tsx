import { useState, useMemo } from "react";
import { Layout, PageHeader } from "@/components/Layout";
import { usePets } from "@/hooks/use-cats";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  ShoppingCart, Search, Star, Heart, MapPin, Sparkles, X,
  SlidersHorizontal, ChevronDown, Cat, Dog, Bird, Mouse, Turtle,
  Package, Minus, Plus, ShoppingBag, ArrowLeft, Loader2, Store
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  rating: number;
  reviews: Review[];
  category: string;
  petTypes: string[];
  store: string;
  storeId: number;
  image: string;
  badge?: string;
  inStock: boolean;
}

interface Review {
  id: number;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

interface Store {
  id: number;
  name: string;
  city: string;
  address: string;
  hours: string;
  rating: number;
  phone: string;
  lat: number;
  lng: number;
}

interface CartItem {
  product: Product;
  quantity: number;
}

// ─── Static Data ──────────────────────────────────────────────────────────────

const STORES: Store[] = [
  // ── Amman ──────────────────────────────────────────────────────────────
  {
    id: 1, name: "Pet Zone Jordan", city: "Amman",
    address: "City Mall, Airport Road, Amman",
    hours: "10am–10pm", rating: 4.8, phone: "+962 6 551 7000",
    lat: 31.9637, lng: 35.9637
  },
  {
    id: 2, name: "Petco Jordan", city: "Amman",
    address: "Abdali Mall, King Hussein St, Amman",
    hours: "9am–9pm", rating: 4.6, phone: "+962 6 460 2200",
    lat: 31.9769, lng: 35.9175
  },
  {
    id: 3, name: "Pawsome Pet Store", city: "Amman",
    address: "Sweifieh Village, Sweifieh, Amman",
    hours: "10am–8pm", rating: 4.5, phone: "+962 6 581 3300",
    lat: 31.9571, lng: 35.8828
  },
  {
    id: 4, name: "Animal House Jordan", city: "Amman",
    address: "Mecca Mall, Wadi Saqra St, Amman",
    hours: "10am–10pm", rating: 4.4, phone: "+962 6 552 8800",
    lat: 31.9480, lng: 35.8761
  },
  // ── Irbid ───────────────────────────────────────────────────────────────
  {
    id: 5, name: "Pet Zone — Irbid", city: "Irbid",
    address: "Irbid Mall, University St, Irbid",
    hours: "10am–9pm", rating: 4.7, phone: "+962 2 724 5555",
    lat: 32.5588, lng: 35.8509
  },
  {
    id: 6, name: "Pets Corner Irbid", city: "Irbid",
    address: "Prince Hassan St, Downtown Irbid",
    hours: "9am–8pm", rating: 4.3, phone: "+962 2 721 3344",
    lat: 32.5503, lng: 35.8444
  },
  // ── Zarqa ───────────────────────────────────────────────────────────────
  {
    id: 7, name: "Happy Animals Pet Shop", city: "Zarqa",
    address: "King Talal St, Zarqa",
    hours: "9am–8pm", rating: 4.2, phone: "+962 5 382 1111",
    lat: 32.0729, lng: 36.0878
  },
  // ── Aqaba ───────────────────────────────────────────────────────────────
  {
    id: 8, name: "Aqaba Pets & Aquarium", city: "Aqaba",
    address: "An-Nahda St, Aqaba",
    hours: "9am–9pm", rating: 4.5, phone: "+962 3 201 5544",
    lat: 29.5310, lng: 35.0069
  },
  // ── Salt ────────────────────────────────────────────────────────────────
  {
    id: 9, name: "Al-Bireh Pet Shop", city: "Salt",
    address: "City Centre, As-Salt",
    hours: "9am–7pm", rating: 4.1, phone: "+962 5 355 2233",
    lat: 32.0392, lng: 35.7278
  },
];

const PRODUCTS: Product[] = [
  {
    id: 1, name: "Royal Canin Adult Dry Food", description: "Complete nutrition for adult cats with optimal digestive health formula.",
    price: 28.99, rating: 4.8, category: "Food", petTypes: ["cat"], store: "Pet Zone Jordan", storeId: 1,
    image: "🍖", badge: "Best Seller", inStock: true,
    reviews: [
      { id: 1, author: "Sarah M.", rating: 5, comment: "My cat absolutely loves this! Great quality.", date: "Mar 2026" },
      { id: 2, author: "Tom K.", rating: 5, comment: "Best cat food I've found. Shinier coat after 2 weeks.", date: "Feb 2026" },
      { id: 3, author: "Linda P.", rating: 4, comment: "Good food, a bit pricey but worth it.", date: "Feb 2026" },
    ]
  },
  {
    id: 2, name: "Interactive Laser Toy", description: "Automatic rotating laser pointer with 5 speed settings and auto shut-off.",
    price: 19.99, rating: 4.6, category: "Toys", petTypes: ["cat", "dog"], store: "Petco Jordan", storeId: 2,
    image: "🔴", badge: "Popular", inStock: true,
    reviews: [
      { id: 4, author: "Mike R.", rating: 5, comment: "My cats go absolutely crazy for this!", date: "Mar 2026" },
      { id: 5, author: "Amy S.", rating: 4, comment: "Works great, battery life could be better.", date: "Jan 2026" },
    ]
  },
  {
    id: 3, name: "Orthopedic Memory Foam Bed", description: "Premium memory foam pet bed with washable cover. Available in 3 sizes.",
    price: 49.99, rating: 4.9, category: "Bedding", petTypes: ["cat", "dog"], store: "Pet Zone Jordan", storeId: 1,
    image: "🛏️", badge: "New", inStock: true,
    reviews: [
      { id: 6, author: "Jessica L.", rating: 5, comment: "My dog sleeps through the night now!", date: "Mar 2026" },
      { id: 7, author: "Carlos M.", rating: 5, comment: "Perfect size and so soft. Great purchase.", date: "Mar 2026" },
    ]
  },
  {
    id: 4, name: "Premium Bird Seed Mix", description: "All-natural seed blend with sunflower, millet, and safflower for optimal bird health.",
    price: 14.99, rating: 4.5, category: "Food", petTypes: ["bird"], store: "Pawsome Pet Store", storeId: 3,
    image: "🌾", inStock: true,
    reviews: [
      { id: 8, author: "Nina B.", rating: 5, comment: "My budgies love this blend. Fresh and fragrant.", date: "Feb 2026" },
    ]
  },
  {
    id: 5, name: "Hamster Wooden Wheel 20cm", description: "Silent running wooden exercise wheel. No squeaking, smooth bearings.",
    price: 12.99, rating: 4.7, category: "Exercise", petTypes: ["hamster"], store: "Petco Jordan", storeId: 2,
    image: "⚙️", inStock: true,
    reviews: [
      { id: 9, author: "David W.", rating: 5, comment: "Finally a silent wheel! Great quality wood.", date: "Mar 2026" },
    ]
  },
  {
    id: 6, name: "Turtle Aquatic Pellets", description: "Nutritionally balanced floating pellets for aquatic turtles. Rich in vitamins and calcium.",
    price: 9.99, rating: 4.4, category: "Food", petTypes: ["turtle"], store: "Pet Zone Jordan", storeId: 1,
    image: "🌿", inStock: true,
    reviews: [
      { id: 10, author: "Zoe A.", rating: 4, comment: "Good food, turtles eat it well.", date: "Jan 2026" },
    ]
  },
  {
    id: 7, name: "Dog Training Treats Pack", description: "Low-calorie training treats with real chicken. Perfect bite-sized pieces for positive reinforcement.",
    price: 11.99, rating: 4.8, category: "Treats", petTypes: ["dog"], store: "Pawsome Pet Store", storeId: 3,
    image: "🐾", badge: "Best Seller", inStock: true,
    reviews: [
      { id: 11, author: "Ryan T.", rating: 5, comment: "Perfect for training. My dog responds so well!", date: "Mar 2026" },
      { id: 12, author: "Julia K.", rating: 5, comment: "Great value and my pup loves them.", date: "Feb 2026" },
    ]
  },
  {
    id: 8, name: "Cat Scratching Tree Tower", description: "5-level cat condo with sisal scratching posts, perches, and dangling toys.",
    price: 79.99, rating: 4.7, category: "Furniture", petTypes: ["cat"], store: "Pet Zone Jordan", storeId: 1,
    image: "🌲", inStock: true,
    reviews: [
      { id: 13, author: "Priya S.", rating: 5, comment: "My two cats both use it constantly. Sturdy!", date: "Mar 2026" },
    ]
  },
  {
    id: 9, name: "Bird Perch Swing Set", description: "Natural wood perch swing with colorful beads. Provides mental stimulation and exercise.",
    price: 8.99, rating: 4.3, category: "Toys", petTypes: ["bird"], store: "Petco Jordan", storeId: 2,
    image: "🦜", inStock: true,
    reviews: [
      { id: 14, author: "Marco V.", rating: 4, comment: "Good quality wood, birds enjoy it.", date: "Feb 2026" },
    ]
  },
  {
    id: 10, name: "Universal Pet Nail Clippers", description: "Professional-grade stainless steel nail clippers with safety guard. Works for cats, dogs, birds.",
    price: 13.99, rating: 4.6, category: "Grooming", petTypes: ["cat", "dog", "bird", "hamster", "turtle"], store: "Pawsome Pet Store", storeId: 3,
    image: "✂️", inStock: true,
    reviews: [
      { id: 15, author: "Chen L.", rating: 5, comment: "Great clippers, very sharp and easy to use.", date: "Mar 2026" },
    ]
  },
  {
    id: 11, name: "Hypoallergenic Dog Shampoo", description: "Gentle, soap-free formula for sensitive skin. Oatmeal and aloe vera enriched.",
    price: 16.99, rating: 4.5, category: "Grooming", petTypes: ["dog"], store: "Pet Zone Jordan", storeId: 1,
    image: "🧴", inStock: false,
    reviews: [
      { id: 16, author: "Fatima H.", rating: 5, comment: "No more itchy skin! This is amazing for my labrador.", date: "Feb 2026" },
    ]
  },
  {
    id: 12, name: "Hamster Hideout House", description: "Cozy wooden hideout for hamsters, gerbils and mice. Natural, safe wood with easy cleaning.",
    price: 10.99, rating: 4.8, category: "Accessories", petTypes: ["hamster"], store: "Pawsome Pet Store", storeId: 3,
    image: "🏠", inStock: true,
    reviews: [
      { id: 17, author: "Olga N.", rating: 5, comment: "My hamster loves his little house! Excellent craftsmanship.", date: "Mar 2026" },
    ]
  },
];

const PET_TYPE_OPTIONS = [
  { id: "all", label: "All Pets", icon: "🐾" },
  { id: "cat", label: "Cats", icon: "🐱" },
  { id: "dog", label: "Dogs", icon: "🐶" },
  { id: "bird", label: "Birds", icon: "🐦" },
  { id: "hamster", label: "Hamsters", icon: "🐹" },
  { id: "turtle", label: "Turtles", icon: "🐢" },
];

const CATEGORIES = ["All", "Food", "Toys", "Bedding", "Treats", "Grooming", "Exercise", "Furniture", "Accessories"];

// ─── Main Component ──────────────────────────────────────────────────────────

type ShopView = "products" | "cart" | "stores" | "ai-picks";

export default function Shop() {
  const [view, setView] = useState<ShopView>("products");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Set<number>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPetType, setSelectedPetType] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [priceRange, setPriceRange] = useState([0, 100]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [aiRecommendations, setAiRecommendations] = useState<string>("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPetId, setAiPetId] = useState<number | null>(null);
  const { data: pets } = usePets();
  const { toast } = useToast();

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter(p => {
      const matchesPetType = selectedPetType === "all" || p.petTypes.includes(selectedPetType);
      const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
      const matchesPrice = p.price >= priceRange[0] && p.price <= priceRange[1];
      const matchesSearch = !searchQuery || 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesPetType && matchesCategory && matchesPrice && matchesSearch;
    });
  }, [selectedPetType, selectedCategory, priceRange, searchQuery]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(i => i.product.id === product.id);
      if (existing) return prev.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { product, quantity: 1 }];
    });
    toast({ title: "Added to cart!", description: product.name });
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(i => i.product.id !== productId));
  };

  const updateCartQty = (productId: number, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.product.id !== productId) return i;
      const newQty = i.quantity + delta;
      return newQty <= 0 ? null : { ...i, quantity: newQty };
    }).filter(Boolean) as CartItem[]);
  };

  const toggleWishlist = (productId: number) => {
    setWishlist(prev => {
      const next = new Set(prev);
      if (next.has(productId)) { next.delete(productId); } else { next.add(productId); }
      return next;
    });
  };

  const getAiRecommendations = async (petId: number) => {
    const pet = pets?.find(p => p.id === petId);
    if (!pet) return;
    setAiLoading(true);
    setAiPetId(petId);
    setView("ai-picks");
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          message: `Based on this pet profile, recommend 3-4 specific product categories and types that would be most beneficial. Format as a bulleted list with brief explanations for each.`,
          petContext: { type: pet.type, name: pet.name, age: pet.age, weight: pet.weight, breed: pet.breed || undefined }
        })
      });
      const data = await res.json();
      setAiRecommendations(data.reply || "");
    } catch {
      setAiRecommendations("Could not load recommendations. Please try again.");
    } finally {
      setAiLoading(false);
    }
  };

  if (selectedProduct) {
    return <ProductDetail product={selectedProduct} onBack={() => setSelectedProduct(null)} onAddToCart={addToCart} wishlist={wishlist} onToggleWishlist={toggleWishlist} />;
  }

  return (
    <Layout>
      <div className="pb-24">
        {/* Header */}
        <div className="px-6 pt-12 pb-4 bg-white sticky top-0 z-30 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-display font-black text-foreground">Pet Shop</h1>
            <button
              data-testid="cart-button"
              onClick={() => setView("cart")}
              className="relative w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white text-[10px] font-black rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              data-testid="input-search"
              placeholder="Search products..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-10 h-10 rounded-xl bg-neutral-50 border-transparent text-sm"
            />
          </div>

          {/* Sub-nav tabs */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1 pb-1">
            {(["products", "ai-picks", "stores"] as ShopView[]).map(v => (
              <button
                key={v}
                data-testid={`tab-${v}`}
                onClick={() => setView(v)}
                className={cn(
                  "flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all",
                  view === v ? "bg-primary text-white shadow-md" : "bg-neutral-100 text-muted-foreground"
                )}
              >
                {v === "products" && <Package className="w-3 h-3" />}
                {v === "ai-picks" && <Sparkles className="w-3 h-3" />}
                {v === "stores" && <MapPin className="w-3 h-3" />}
                {v === "products" ? "Products" : v === "ai-picks" ? "AI Picks" : "Stores"}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {view === "products" && (
            <motion.div key="products" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ProductsView
                products={filteredProducts}
                selectedPetType={selectedPetType}
                setSelectedPetType={setSelectedPetType}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                priceRange={priceRange}
                setPriceRange={setPriceRange}
                wishlist={wishlist}
                onToggleWishlist={toggleWishlist}
                onAddToCart={addToCart}
                onSelectProduct={setSelectedProduct}
              />
            </motion.div>
          )}

          {view === "ai-picks" && (
            <motion.div key="ai-picks" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <AiPicksView
                pets={pets || []}
                recommendations={aiRecommendations}
                loading={aiLoading}
                selectedPetId={aiPetId}
                onSelectPet={getAiRecommendations}
                products={PRODUCTS}
                onAddToCart={addToCart}
                onSelectProduct={setSelectedProduct}
              />
            </motion.div>
          )}

          {view === "stores" && (
            <motion.div key="stores" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <StoresView stores={STORES} />
            </motion.div>
          )}

          {view === "cart" && (
            <motion.div key="cart" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <CartView
                cart={cart}
                total={cartTotal}
                onBack={() => setView("products")}
                onRemove={removeFromCart}
                onUpdateQty={updateCartQty}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}

// ─── Products View ────────────────────────────────────────────────────────────

function ProductsView({
  products, selectedPetType, setSelectedPetType, selectedCategory, setSelectedCategory,
  priceRange, setPriceRange, wishlist, onToggleWishlist, onAddToCart, onSelectProduct
}: any) {
  return (
    <div className="px-6 pt-4">
      {/* Pet type filter pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-2 px-2 pb-3 mb-2">
        {PET_TYPE_OPTIONS.map(opt => (
          <button
            key={opt.id}
            data-testid={`filter-pet-${opt.id}`}
            onClick={() => setSelectedPetType(opt.id)}
            className={cn(
              "flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all border",
              selectedPetType === opt.id
                ? "bg-primary/10 text-primary border-primary/30"
                : "bg-white text-muted-foreground border-neutral-200 hover:border-neutral-300"
            )}
          >
            <span>{opt.icon}</span>
            {opt.label}
          </button>
        ))}
      </div>

      {/* Category filter + price filter */}
      <div className="flex gap-2 mb-4">
        <div className="flex-1">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="h-9 rounded-xl text-xs font-bold bg-neutral-50 border-transparent" data-testid="select-category">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              {CATEGORIES.map(cat => (
                <SelectItem key={cat} value={cat} className="text-sm font-medium">{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="h-9 rounded-xl gap-1.5 text-xs font-bold border-neutral-200" data-testid="button-price-filter">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Price
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="rounded-t-3xl">
            <SheetHeader className="mb-6">
              <SheetTitle className="font-display font-black">Price Range</SheetTitle>
            </SheetHeader>
            <div className="px-4">
              <div className="flex justify-between text-sm font-bold text-muted-foreground mb-4">
                <span>${priceRange[0]}</span>
                <span>${priceRange[1]}</span>
              </div>
              <Slider
                min={0} max={100} step={5}
                value={priceRange}
                onValueChange={setPriceRange}
                className="mb-8"
              />
              <p className="text-center text-sm text-muted-foreground">
                Showing products ${priceRange[0]} – ${priceRange[1]}
              </p>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Results count */}
      <p className="text-xs font-bold text-muted-foreground mb-4">
        {products.length} {products.length === 1 ? "product" : "products"} found
      </p>

      {/* Product grid */}
      {products.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-bold">No products found</p>
          <p className="text-sm">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 pb-8">
          {products.map((product: Product, idx: number) => (
            <ProductCard
              key={product.id}
              product={product}
              index={idx}
              inWishlist={wishlist.has(product.id)}
              onToggleWishlist={() => onToggleWishlist(product.id)}
              onAddToCart={() => onAddToCart(product)}
              onSelect={() => onSelectProduct(product)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ProductCard({ product, index, inWishlist, onToggleWishlist, onAddToCart, onSelect }: {
  product: Product; index: number; inWishlist: boolean;
  onToggleWishlist: () => void; onAddToCart: () => void; onSelect: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      data-testid={`card-product-${product.id}`}
      className={cn("bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden", !product.inStock && "opacity-60")}
    >
      <div className="relative">
        <button onClick={onSelect} className="w-full h-28 bg-gradient-to-br from-primary/5 to-secondary/5 flex items-center justify-center text-5xl">
          {product.image}
        </button>
        {product.badge && (
          <span className="absolute top-2 left-2 bg-primary text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">
            {product.badge}
          </span>
        )}
        {!product.inStock && (
          <span className="absolute top-2 right-2 bg-neutral-800 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">
            Out of Stock
          </span>
        )}
        <button
          data-testid={`button-wishlist-${product.id}`}
          onClick={onToggleWishlist}
          className="absolute top-2 right-2 w-7 h-7 bg-white rounded-full shadow-sm flex items-center justify-center"
        >
          <Heart className={cn("w-4 h-4", inWishlist ? "fill-red-500 text-red-500" : "text-neutral-400")} />
        </button>
      </div>

      <div className="p-3">
        <button onClick={onSelect} className="text-left w-full">
          <h3 className="text-sm font-bold text-foreground leading-tight mb-1 line-clamp-2">{product.name}</h3>
        </button>
        <div className="flex items-center gap-1 mb-2">
          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
          <span className="text-xs font-bold text-foreground">{product.rating}</span>
          <span className="text-[10px] text-muted-foreground">({product.reviews.length})</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-base font-black text-primary">${product.price}</span>
          <button
            data-testid={`button-add-to-cart-${product.id}`}
            disabled={!product.inStock}
            onClick={onAddToCart}
            className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center hover:bg-primary/90 disabled:opacity-40 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Product Detail ────────────────────────────────────────────────────────────

function ProductDetail({ product, onBack, onAddToCart, wishlist, onToggleWishlist }: {
  product: Product; onBack: () => void; onAddToCart: (p: Product) => void;
  wishlist: Set<number>; onToggleWishlist: (id: number) => void;
}) {
  const [activeTab, setActiveTab] = useState<"details" | "reviews">("details");
  const store = STORES.find(s => s.id === product.storeId);

  return (
    <Layout showNav={false}>
      <div className="pb-32">
        {/* Back button + wishlist */}
        <div className="flex items-center justify-between px-6 pt-12 pb-4 bg-white sticky top-0 z-30">
          <button onClick={onBack} className="flex items-center gap-2 text-sm font-bold text-foreground">
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <button
            data-testid={`button-wishlist-detail-${product.id}`}
            onClick={() => onToggleWishlist(product.id)}
            className="w-10 h-10 bg-neutral-100 rounded-full flex items-center justify-center"
          >
            <Heart className={cn("w-5 h-5", wishlist.has(product.id) ? "fill-red-500 text-red-500" : "text-neutral-400")} />
          </button>
        </div>

        {/* Product hero */}
        <div className="h-52 bg-gradient-to-br from-primary/5 to-secondary/10 flex items-center justify-center text-8xl mb-6">
          {product.image}
        </div>

        <div className="px-6">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 pr-4">
              <h1 className="text-2xl font-display font-black text-foreground leading-tight">{product.name}</h1>
              <p className="text-sm text-muted-foreground mt-1">from {product.store}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-black text-primary">${product.price}</p>
              {product.badge && <Badge className="text-[10px]">{product.badge}</Badge>}
            </div>
          </div>

          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center gap-1">
              {[1,2,3,4,5].map(n => (
                <Star key={n} className={cn("w-4 h-4", n <= Math.round(product.rating) ? "fill-yellow-400 text-yellow-400" : "text-neutral-200")} />
              ))}
              <span className="text-sm font-bold ml-1">{product.rating}</span>
            </div>
            <span className="text-sm text-muted-foreground">• {product.reviews.length} reviews</span>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 border-b border-neutral-100 mb-4">
            {(["details", "reviews"] as const).map(tab => (
              <button
                key={tab}
                data-testid={`tab-detail-${tab}`}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "pb-2 text-sm font-bold capitalize transition-colors border-b-2 -mb-px",
                  activeTab === tab ? "border-primary text-primary" : "border-transparent text-muted-foreground"
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === "details" ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
              <div className="flex flex-wrap gap-2">
                {product.petTypes.map(pt => (
                  <Badge key={pt} variant="secondary" className="text-xs capitalize">{pt}</Badge>
                ))}
                <Badge variant="outline" className="text-xs">{product.category}</Badge>
              </div>
              {store && (
                <div className="bg-neutral-50 rounded-2xl p-4 flex items-start gap-3">
                  <Store className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-bold text-sm">{store.name}</p>
                    <p className="text-xs text-muted-foreground">{store.address} • {store.distance}</p>
                    <p className="text-xs text-muted-foreground">{store.hours}</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {product.reviews.map((review: Review) => (
                <div key={review.id} className="border-b border-neutral-50 pb-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm">{review.author}</span>
                    <span className="text-xs text-muted-foreground">{review.date}</span>
                  </div>
                  <div className="flex gap-0.5 mb-1.5">
                    {[1,2,3,4,5].map(n => (
                      <Star key={n} className={cn("w-3 h-3", n <= review.rating ? "fill-yellow-400 text-yellow-400" : "text-neutral-200")} />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground">{review.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add to Cart */}
      <div className="fixed bottom-0 left-0 right-0 flex justify-center pointer-events-none">
        <div className="w-full max-w-md p-6 bg-white/95 backdrop-blur-md border-t border-border/40 pointer-events-auto">
          <Button
            data-testid="button-add-to-cart-detail"
            disabled={!product.inStock}
            onClick={() => onAddToCart(product)}
            className="w-full h-14 rounded-xl font-bold text-base shadow-lg shadow-primary/20"
          >
            <ShoppingCart className="w-5 h-5 mr-2" />
            {product.inStock ? `Add to Cart • $${product.price}` : "Out of Stock"}
          </Button>
        </div>
      </div>
    </Layout>
  );
}

// ─── AI Picks View ────────────────────────────────────────────────────────────

function AiPicksView({ pets, recommendations, loading, selectedPetId, onSelectPet, products, onAddToCart, onSelectProduct }: any) {
  const petIcons: Record<string, string> = { cat: "🐱", dog: "🐶", bird: "🐦", hamster: "🐹", turtle: "🐢" };

  const recommendedProducts = selectedPetId
    ? products.filter((p: Product) => {
        const pet = pets.find((pet: any) => pet.id === selectedPetId);
        return pet && p.petTypes.includes(pet.type);
      }).slice(0, 4)
    : [];

  return (
    <div className="px-6 pt-4">
      <div className="bg-gradient-to-br from-violet-500/10 to-primary/5 rounded-3xl p-5 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-violet-600" />
          <h2 className="font-display font-black text-foreground">AI Product Picks</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Get personalized product recommendations based on your pet's profile.
        </p>

        {pets.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">Add a pet first to get recommendations.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {pets.map((pet: any) => (
              <button
                key={pet.id}
                data-testid={`button-ai-pet-${pet.id}`}
                onClick={() => onSelectPet(pet.id)}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-full text-sm font-bold transition-all border",
                  selectedPetId === pet.id
                    ? "bg-violet-600 text-white border-violet-600"
                    : "bg-white text-foreground border-neutral-200"
                )}
              >
                <span>{petIcons[pet.type] || "🐾"}</span>
                {pet.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading && (
        <div className="flex flex-col items-center py-12">
          <Loader2 className="w-8 h-8 text-primary animate-spin mb-3" />
          <p className="text-sm font-bold text-muted-foreground">Analyzing pet profile...</p>
        </div>
      )}

      {!loading && recommendations && (
        <div className="mb-6">
          <h3 className="font-display font-bold text-foreground mb-3">Recommendations</h3>
          <div className="bg-white rounded-2xl p-4 border border-neutral-100 shadow-sm">
            <div className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{recommendations}</div>
          </div>
        </div>
      )}

      {!loading && recommendedProducts.length > 0 && (
        <div>
          <h3 className="font-display font-bold text-foreground mb-3">Suggested Products</h3>
          <div className="grid grid-cols-2 gap-4">
            {recommendedProducts.map((product: Product, idx: number) => (
              <ProductCard
                key={product.id}
                product={product}
                index={idx}
                inWishlist={false}
                onToggleWishlist={() => {}}
                onAddToCart={() => onAddToCart(product)}
                onSelect={() => onSelectProduct(product)}
              />
            ))}
          </div>
        </div>
      )}

      {!loading && !recommendations && pets.length > 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-bold">Select a pet above</p>
          <p className="text-sm">to get AI-powered product recommendations</p>
        </div>
      )}
    </div>
  );
}

// ─── Stores View ──────────────────────────────────────────────────────────────

const CITIES = ["All", "Amman", "Irbid", "Zarqa", "Aqaba", "Salt"];

function StoresView({ stores }: { stores: Store[] }) {
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [selectedCity, setSelectedCity] = useState("All");

  const filtered = selectedCity === "All" ? stores : stores.filter(s => s.city === selectedCity);

  return (
    <div className="px-6 pt-4 pb-8">
      {/* Map — covers all of Jordan */}
      <div className="rounded-3xl overflow-hidden border border-neutral-100 shadow-md mb-5 h-48">
        <iframe
          title="Pet Stores in Jordan"
          width="100%"
          height="100%"
          frameBorder="0"
          scrolling="no"
          src="https://www.openstreetmap.org/export/embed.html?bbox=34.9%2C29.2%2C39.3%2C33.4&layer=mapnik"
          className="w-full h-full"
        />
      </div>

      {/* City filter pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1 pb-3 mb-2">
        {CITIES.map(city => (
          <button
            key={city}
            data-testid={`filter-city-${city}`}
            onClick={() => { setSelectedCity(city); setSelectedStore(null); }}
            className={cn(
              "flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all border",
              selectedCity === city
                ? "bg-primary text-white border-primary shadow-md"
                : "bg-white text-muted-foreground border-neutral-200 hover:border-neutral-300"
            )}
          >
            {city}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-bold text-foreground">
          Pet Shops in Jordan
        </h2>
        <span className="text-xs font-bold text-muted-foreground">{filtered.length} stores</span>
      </div>

      <div className="space-y-3">
        {filtered.map((store, idx) => (
          <motion.div
            key={store.id}
            data-testid={`card-store-${store.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
            onClick={() => setSelectedStore(selectedStore?.id === store.id ? null : store)}
            className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-4 cursor-pointer hover:border-primary/20 transition-all"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary flex-shrink-0">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-bold text-sm text-foreground">{store.name}</h3>
                    <span className="text-[10px] font-bold bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
                      {store.city}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{store.address}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{store.hours}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0 mt-0.5">
                <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                <span className="text-xs font-bold">{store.rating}</span>
              </div>
            </div>

            <AnimatePresence>
              {selectedStore?.id === store.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-3 pt-3 border-t border-neutral-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-muted-foreground">{store.phone}</span>
                    <Button
                      size="sm"
                      className="h-8 rounded-full text-xs font-bold"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(
                          `https://www.google.com/maps/dir/?api=1&destination=${store.lat},${store.lng}&destination_place_name=${encodeURIComponent(store.name)}`,
                          "_blank"
                        );
                      }}
                    >
                      Get Directions
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ─── Cart View ────────────────────────────────────────────────────────────────

function CartView({ cart, total, onBack, onRemove, onUpdateQty }: {
  cart: CartItem[]; total: number; onBack: () => void;
  onRemove: (id: number) => void; onUpdateQty: (id: number, delta: number) => void;
}) {
  const { toast } = useToast();

  const handleCheckout = () => {
    toast({ title: "Order placed!", description: "Thank you for your purchase! 🎉" });
  };

  return (
    <div className="px-6 pt-4 pb-32">
      <button onClick={onBack} className="flex items-center gap-2 text-sm font-bold text-foreground mb-5">
        <ArrowLeft className="w-4 h-4" />
        Continue Shopping
      </button>

      <h2 className="font-display font-black text-xl text-foreground mb-4">Your Cart</h2>

      {cart.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <ShoppingBag className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <p className="font-bold text-foreground">Your cart is empty</p>
          <p className="text-sm">Add some products to get started</p>
        </div>
      ) : (
        <div className="space-y-4">
          {cart.map(item => (
            <motion.div
              key={item.product.id}
              layout
              data-testid={`cart-item-${item.product.id}`}
              className="flex items-center gap-4 bg-white rounded-2xl p-4 border border-neutral-100 shadow-sm"
            >
              <div className="w-14 h-14 bg-primary/5 rounded-xl flex items-center justify-center text-3xl flex-shrink-0">
                {item.product.image}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-sm text-foreground line-clamp-1">{item.product.name}</h4>
                <p className="text-sm font-black text-primary mt-0.5">${(item.product.price * item.quantity).toFixed(2)}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  data-testid={`button-decrease-${item.product.id}`}
                  onClick={() => onUpdateQty(item.product.id, -1)}
                  className="w-7 h-7 rounded-full bg-neutral-100 flex items-center justify-center text-foreground hover:bg-neutral-200 transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-sm font-black w-4 text-center">{item.quantity}</span>
                <button
                  data-testid={`button-increase-${item.product.id}`}
                  onClick={() => onUpdateQty(item.product.id, 1)}
                  className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  data-testid={`button-remove-${item.product.id}`}
                  onClick={() => onRemove(item.product.id)}
                  className="ml-1 w-7 h-7 rounded-full bg-red-50 text-red-400 flex items-center justify-center hover:bg-red-100 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}

          {/* Order summary */}
          <div className="bg-neutral-50 rounded-2xl p-4 mt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-bold">${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Shipping</span>
              <span className="font-bold text-green-600">Free</span>
            </div>
            <div className="border-t border-neutral-200 pt-2 flex justify-between">
              <span className="font-black text-foreground">Total</span>
              <span className="font-black text-primary text-lg">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}

      {cart.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 flex justify-center pointer-events-none">
          <div className="w-full max-w-md p-6 bg-white/95 backdrop-blur-md border-t border-border/40 pointer-events-auto">
            <Button
              data-testid="button-checkout"
              onClick={handleCheckout}
              className="w-full h-14 rounded-xl font-bold text-base shadow-lg shadow-primary/20"
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              Checkout • ${total.toFixed(2)}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
