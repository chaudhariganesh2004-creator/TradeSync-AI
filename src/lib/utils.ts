import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatUSD(amount: number, decimals = 0): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

export function formatCompactUSD(amount: number): string {
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(2).replace(/\.00$/, "")}M`;
  }
  if (amount >= 1_000) {
    return `$${(amount / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return formatUSD(amount);
}

export function truncateHash(hash: string, start = 8, end = 5): string {
  if (hash.length <= start + end + 3) return hash;
  return `${hash.slice(0, start)}...${hash.slice(-end)}`;
}

export function generateProofHash(seed: string): string {
  let acc = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    acc ^= seed.charCodeAt(i);
    acc = Math.imul(acc, 16777619);
  }
  const hex1 = Math.abs(acc).toString(16).toUpperCase().padStart(8, "A");
  const hex2 = Math.abs(Math.imul(acc, 31)).toString(16).toUpperCase().padStart(8, "4");
  const hex3 = Math.abs(Math.imul(acc, 97)).toString(16).toUpperCase().padStart(4, "B");
  return `0x7F4A${hex1.slice(0, 4)}${hex2.slice(0, 6)}${hex3.slice(0, 3)}B92`;
}
