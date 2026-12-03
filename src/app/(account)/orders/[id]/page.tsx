import { Suspense } from "react";

import { OrderDetailView } from "@/components/account/OrderDetailView";

export const metadata = { title: "Order details" };

export default function Page() {
  return <Suspense><OrderDetailView /></Suspense>;
}
