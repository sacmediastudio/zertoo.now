"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/lang-context";
import { ApiError, fetchMyLoyaltyCards, type MyLoyaltyCard } from "@/lib/eats-api";
import { useLoyaltyAccount } from "@/lib/loyalty-account";
import AuthForm from "../../_components/auth-form";
import NavIcon from "../../_components/nav-icon";

// Con más sellos que esto, los círculos ocupan demasiado: se usa una barra.
const MAX_STAMP_CIRCLES = 20;

// Hay algo que reclamar: un código enviado o una tarjeta llena sin código.
function isReady(card: MyLoyaltyCard) {
  return !!card.pendingRewards?.length || (card.active && card.stamps >= card.visitsNeeded);
}

// Port web de MyLoyaltyScreen de la app nativa ("Mis premios").
export default function MyLoyaltyScreen() {
  const { t } = useLang();
  const router = useRouter();
  const loyaltyAccount = useLoyaltyAccount();
  const [cards, setCards] = useState<MyLoyaltyCard[] | null>(null);
  const [failed, setFailed] = useState(false);
  const email = loyaltyAccount.account?.email;
  const token = loyaltyAccount.account?.accessToken;
  const verified = loyaltyAccount.step === "verified";

  const load = useCallback(async () => {
    if (!email || !token) return;
    setFailed(false);
    try {
      setCards(await fetchMyLoyaltyCards(email, token));
    } catch (err) {
      // Solo se cierra la sesión si el servidor la rechaza; una falla de red no.
      if (err instanceof ApiError && err.status === 401) {
        setCards(null);
        loyaltyAccount.invalidate(err.message);
      } else {
        setFailed(true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email, token]);

  useEffect(() => {
    if (verified) load();
  }, [verified, load]);

  function logout() {
    setCards(null);
    loyaltyAccount.logout();
  }

  // Primero las tarjetas que tienen algo que reclamar.
  const sorted = [...(cards ?? [])].sort((a, b) => Number(isReady(b)) - Number(isReady(a)));

  return (
    <div className="min-h-screen animate-slide-up bg-eats-bg">
      <header className="bg-eats-header px-5 py-[18px]">
        <div className="mx-auto flex max-w-xl items-center justify-between">
          <h1 className="text-xl font-extrabold text-graphite">{t.loyalty.title}</h1>
          <button
            type="button"
            onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
            aria-label="Close"
            className="text-lg font-semibold text-graphite/60"
          >
            ✕
          </button>
        </div>
      </header>

      <main className="mx-auto flex max-w-xl flex-col gap-3.5 p-5">
        {!verified ? (
          <AuthForm account={loyaltyAccount} introText={t.loyalty.subtitle} />
        ) : (
          <>
            {cards === null && !failed && (
              <div className="flex justify-center py-6">
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-graphite/30 border-t-graphite" />
              </div>
            )}
            {failed && (
              <div className="flex flex-col items-center gap-2.5 py-4">
                <p className="text-[13px] text-eats-special">{t.loyalty.loadFailed}</p>
                <button type="button" onClick={load} className="rounded-[14px] bg-graphite px-4 py-2 text-[13px] font-semibold text-white">
                  {t.errors.retry}
                </button>
              </div>
            )}
            {cards?.length === 0 && <p className="text-[13px] leading-[19px] text-graphite/60">{t.loyalty.empty}</p>}
            {sorted.map((card) => (
              <RewardCard key={card.cardId} card={card} email={email!} />
            ))}

            <button type="button" onClick={logout} className="mt-2 text-center text-[13px] font-semibold text-graphite/60">
              {t.profile.logout}
            </button>
          </>
        )}
      </main>
    </div>
  );
}

function RewardCard({ card, email }: { card: MyLoyaltyCard; email: string }) {
  const { lang, t } = useLang();
  const needed = Math.max(1, card.visitsNeeded);
  const pending = card.pendingRewards ?? [];
  // Al enviar el código, el servidor reinicia la tarjeta. Mientras no haya
  // sellos nuevos, se sigue mostrando llena para que el premio se entienda.
  const shown = pending.length && card.stamps === 0 ? needed : Math.min(card.stamps, needed);
  const full = !pending.length && card.active && card.stamps >= needed;
  const date = (iso: string) => new Date(iso).toLocaleDateString(lang, { day: "numeric", month: "long" });

  return (
    <div
      className={`flex flex-col gap-3 rounded-[20px] border-2 bg-white p-4 shadow-[0_8px_20px_rgba(0,0,0,0.06)] ${
        isReady(card) ? "border-lime" : "border-transparent"
      }`}
    >
      <div className="flex items-center gap-3">
        {card.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={card.logoUrl} alt="" className="h-11 w-11 rounded-[10px] object-cover" />
        ) : (
          <div className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-graphite text-base font-bold text-white">
            {card.businessName.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-bold text-graphite">{card.businessName}</p>
          <p className="mt-0.5 text-xs text-graphite/60">{t.loyalty.stampsOf(shown, needed)}</p>
        </div>
      </div>

      {needed <= MAX_STAMP_CIRCLES ? (
        <div aria-hidden className="flex flex-wrap gap-2">
          {Array.from({ length: needed }, (_, i) => {
            const filled = i < shown;
            return (
              <span
                key={i}
                className={`flex h-8 w-8 items-center justify-center rounded-full border text-[15px] font-extrabold ${
                  filled ? "border-lime bg-lime text-graphite" : "border-graphite/10 bg-eats-chip text-graphite/40"
                }`}
              >
                {i === needed - 1 ? <NavIcon name="gift" size={16} /> : filled && "✓"}
              </span>
            );
          })}
        </div>
      ) : (
        <div className="h-2 overflow-hidden rounded bg-eats-chip">
          <div className="h-2 rounded bg-lime" style={{ width: `${(shown / needed) * 100}%` }} />
        </div>
      )}

      {!!card.reward && !pending.length && <p className="text-xs text-graphite/60">{t.loyalty.rewardLabel(card.reward)}</p>}

      {pending.map((reward, i) => (
        <div key={i} className="flex flex-col gap-1 rounded-[14px] bg-graphite p-3.5 text-[13px] leading-[18px] text-white">
          <p className="text-[15px] font-extrabold text-lime">🎉 {t.loyalty.cardFull}</p>
          <p className="text-sm font-bold">{reward.name}</p>
          <p className="break-words">{t.loyalty.codeEmailed(email)}</p>
          <p>{t.loyalty.showCode(card.businessName, date(reward.expiresAt))}</p>
        </div>
      ))}
      {full && (
        <div className="flex flex-col gap-1 rounded-[14px] bg-graphite p-3.5 text-[13px] leading-[18px] text-white">
          <p className="text-[15px] font-extrabold text-lime">🎉 {t.loyalty.cardFull}</p>
          <p>{t.loyalty.askAtBusiness(card.businessName)}</p>
        </div>
      )}

      {!card.active && <p className="text-[11px] font-semibold text-eats-special">{t.loyalty.inactiveTag}</p>}
    </div>
  );
}
