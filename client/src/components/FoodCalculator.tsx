import { useState, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calculator, Utensils } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FoodCalculatorProps {
  petWeight?: string;
  petName?: string;
  petType?: string;
}

export function FoodCalculator({ petWeight, petName, petType = "cat" }: FoodCalculatorProps) {
  const [weight, setWeight] = useState(petWeight || "");
  const [factor, setFactor] = useState<"neutered" | "intact" | "active">("neutered");

  const weightNum = parseFloat(weight);
  
  // RER = 70 * (weight_kg ^ 0.75) for cats and dogs
  const rer = useMemo(() => {
    if (!weightNum || isNaN(weightNum)) return 0;
    return Math.round(70 * Math.pow(weightNum, 0.75));
  }, [weightNum]);

  // DER (Daily Energy Requirement) multipliers (Simplified generic)
  const multipliers = {
    neutered: 1.2,
    intact: 1.4,
    active: 1.6
  };

  const dailyCalories = Math.round(rer * multipliers[factor]);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 text-xs font-semibold rounded-full border-primary/20 text-primary hover:bg-primary/5 hover:text-primary">
          <Calculator className="w-3.5 h-3.5" />
          Food Calc
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xs rounded-3xl p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-display">
            <div className="p-2 bg-secondary/10 rounded-full text-secondary">
              <Utensils className="w-5 h-5" />
            </div>
            Feeding Guide
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          <div className="space-y-2">
            <Label>{petType.charAt(0).toUpperCase() + petType.slice(1)}'s Weight (kg)</Label>
            <Input 
              type="number" 
              value={weight} 
              onChange={(e) => setWeight(e.target.value)} 
              placeholder="4.5"
              className="text-lg font-bold rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <Label>Activity Level</Label>
            <div className="grid grid-cols-3 gap-2">
              {(['neutered', 'intact', 'active'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setFactor(t)}
                  className={`
                    py-2 px-1 text-xs font-bold rounded-xl border-2 transition-all
                    ${factor === t 
                      ? "border-primary bg-primary/5 text-primary" 
                      : "border-border text-muted-foreground hover:border-primary/30"}
                  `}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {rer > 0 && (
            <div className="bg-gradient-to-br from-primary/10 to-transparent p-5 rounded-2xl border border-primary/10 text-center space-y-1">
              <p className="text-sm text-muted-foreground font-medium">Daily Recommendation</p>
              <div className="text-4xl font-black text-foreground font-display">
                {dailyCalories}
                <span className="text-lg font-bold text-muted-foreground ml-1">kcal</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Base RER: {rer} kcal
              </p>
            </div>
          )}

          <p className="text-xs text-center text-muted-foreground px-4">
            *Consult your vet for precise dietary needs. This is an estimate based on standard formulas.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
