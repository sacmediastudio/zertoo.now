"use client";

import { useEffect, useState } from "react";
import { fetchMyLoyaltyCards, type MyLoyaltyCard } from "./eats-api";
import { LOYALTY_ACCOUNT_STORAGE_KEY, type StoredLoyaltyAccount } from "./loyalty-account";

// Hay algo que reclamar: un código enviado o una tarjeta llena sin código.
export function isRewardReady(card: MyLoyaltyCard) {
  return !!card.pendingRewards?.length || (card.active && card.stamps >= card.visitsNeeded);
}

function readAccount(): StoredLoyaltyAccount | null {
  try {
    const raw = window.localStorage.getItem(LOYALTY_ACCOUNT_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredLoyaltyAccount) : null;
  } catch {
    return null;
  }
}

// true cuando la cuenta con sesión iniciada tiene un premio por reclamar
// (puntito de "Premios"). Sin sesión o ante cualquier falla queda en false:
// el aviso es opcional y nunca debe molestar ni cerrar la sesión.
export function useRewardsReady(): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const account = readAccount();
    if (!account?.email || !account.accessToken) return;
    fetchMyLoyaltyCards(account.email, account.accessToken)
      .then((cards) => active && setReady(cards.some(isRewardReady)))
      .catch(() => active && setReady(false));
    return () => {
      active = false;
    };
  }, []);

  return ready;
}

// Primer nombre de la cuenta con sesión iniciada (o null) para el saludo del inicio.
export function useAccountFirstName(): string | null {
  const [firstName, setFirstName] = useState<string | null>(null);

  useEffect(() => {
    const first = readAccount()?.name?.trim().split(/\s+/)[0];
    setFirstName(first ? first.charAt(0).toLocaleUpperCase() + first.slice(1) : null);
  }, []);

  return firstName;
}
