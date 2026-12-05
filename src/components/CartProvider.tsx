"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { calcCartTotals, type MembershipTier } from "@/lib/domain";
import {
  createBrowserSupabase,
  isPublicSupabaseConfigured,
} from "@/lib/supabase/client";
import type { CartItem } from "@/types";

const STORAGE_KEY = "wineline_cart_v1";

interface CartContextValue {
  items: CartItem[];
  ready: boolean;
  membershipTier: MembershipTier;
  count: number;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  total: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [membershipTier, setMembershipTier] =
    useState<MembershipTier>("member");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // Ignore corrupt storage
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!isPublicSupabaseConfigured()) return;
    const supabase = createBrowserSupabase();

    async function loadTier() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setMembershipTier("member");
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("membership_tier")
        .eq("id", user.id)
        .single();
      const tier = profile?.membership_tier;
      if (tier === "vip" || tier === "svip") {
        setMembershipTier(tier);
      } else {
        setMembershipTier("member");
      }
    }

    loadTier();
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      loadTier();
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, ready]);

  const value = useMemo<CartContextValue>(() => {
    const totals = calcCartTotals(items, membershipTier);
    return {
      items,
      ready,
      membershipTier,
      ...totals,
      addItem(product, qty = 1) {
        if (product.stock <= 0 || qty <= 0) return;
        setItems((prev) => {
          const existing = prev.find((i) => i.product_id === product.product_id);
          if (existing) {
            const nextQty = Math.min(product.stock, existing.quantity + qty);
            return prev.map((i) =>
              i.product_id === product.product_id
                ? { ...i, ...product, quantity: nextQty }
                : i
            );
          }
          return [
            ...prev,
            { ...product, quantity: Math.min(product.stock, qty) },
          ];
        });
      },
      updateQuantity(productId, quantity) {
        setItems((prev) => {
          if (quantity <= 0) return prev.filter((i) => i.product_id !== productId);
          return prev.map((i) =>
            i.product_id === productId
              ? { ...i, quantity: Math.min(i.stock, quantity) }
              : i
          );
        });
      },
      removeItem(productId) {
        setItems((prev) => prev.filter((i) => i.product_id !== productId));
      },
      clearCart() {
        setItems([]);
      },
    };
  }, [items, ready, membershipTier]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
