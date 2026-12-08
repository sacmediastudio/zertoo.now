import type { Metadata } from "next";
import MyLoyaltyScreen from "./my-loyalty-screen";

export const metadata: Metadata = { title: "Zertoo Eats! | Mis premios" };

export default function MyLoyaltyPage() {
  return <MyLoyaltyScreen />;
}
