"use client";

import { usePathname } from "next/navigation";

// Draft notice at the top of each page. Remove <DemoBar /> from app/layout.tsx once real details are in.
const TEXT: Record<string, string> = {
  "/": "Draft homepage. Phone, email, hours, prices and reviews are placeholders until confirmed.",
  "/services": "Draft page. Services, times and prices are placeholders until confirmed.",
  "/book": "Draft page. Booking requests are saved and emailed; the salon confirms each one.",
  "/team": "Draft page. Team names, photos and bios are examples until confirmed.",
  "/gift-cards": "Draft page. Gift card requests are saved; online payment is not connected yet.",
  "/offers": "Draft page. Offers, codes and terms are examples until confirmed.",
};
const DEFAULT = "Draft website. Phone, hours, prices, team and photos are placeholders until confirmed.";

export function DemoBar() {
  const pathname = usePathname();
  return <div className="demo"><div className="wrap">{TEXT[pathname] ?? DEFAULT}</div></div>;
}
