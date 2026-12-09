import type { Metadata } from "next";
import PromosScreen from "./promos-screen";

export const metadata: Metadata = { title: "Zertoo Eats! | Promos y especiales" };

export default function PromosPage() {
  return <PromosScreen />;
}
