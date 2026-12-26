import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { LocateFixed, MapPin, Navigation, Search, Info, Zap, Home } from "lucide-react";
import { localeLinks, ogMeta, breadcrumbLd } from "@/lib/seo";
import { toBnDigits } from "@/lib/format";

const TITLE = "EV Charging Stations Near Me — Dhaka | BanglaEV";
const DESC =
  "ঢাকায় আপনার কাছের EV চার্জিং লোকেশন খুঁজুন — তেজগাঁও, গুলশান, বনানী, উত্তরা, ধানমন্ডি সহ। লোকেশন দিয়ে দূরত্ব দেখুন ও Google Maps-এ দিকনির্দেশনা নিন।";

type Station = {
  id: string;
  name: string;
  area: string;
  zone: "উত্তর ঢাকা" | "মধ্য ঢাকা" | "দক্ষিণ ঢাকা";
  /** Approximate centre of the neighbourhood, not the charger's exact position. */
  lat: number;
  lng: number;
};

// Same locations already listed on /charging. Charger type, connector,
// tariff and opening hours are not verified, so none are shown here.
const STATIONS: Station[] = [
  {
    id: "byd-tejgaon",
    name: "BYD Tejgaon (Aristo Tower)",
    area: "তেজগাঁও",
    zone: "মধ্য ঢাকা",
    lat: 23.7639,
    lng: 90.3925,
  },
  {
    id: "gulshan",
    name: "Gulshan Sheraton",
    area: "গুলশান",
    zone: "মধ্য ঢাকা",
    lat: 23.7925,
    lng: 90.4078,
  },
  {
    id: "banani-11",
    name: "Banani 11",
    area: "বনানী",
    zone: "মধ্য ঢাকা",
    lat: 23.7937,
    lng: 90.4043,
  },
  {
    id: "mohakhali-dohs",
    name: "Mohakhali DOHS",
    area: "মহাখালী",
    zone: "মধ্য ঢাকা",
    lat: 23.7836,
    lng: 90.3936,
  },
  {
    id: "bashundhara",
    name: "Bashundhara R/A",
    area: "বসুন্ধরা",
    zone: "উত্তর ঢাকা",
    lat: 23.8193,
    lng: 90.4526,
  },
  {
    id: "uttara-7",
    name: "Uttara Sector 7",
    area: "উত্তরা",
    zone: "উত্তর ঢাকা",
    lat: 23.8701,
    lng: 90.399,
  },
  {
    id: "mirpur-dohs",
    name: "Mirpur DOHS",
    area: "মিরপুর",
    zone: "উত্তর ঢাকা",
    lat: 23.8366,
    lng: 90.3693,
  },
  {
    id: "dhanmondi-27",
    name: "Dhanmondi 27",
    area: "ধানমন্ডি",
    zone: "দক্ষিণ ঢাকা",
    lat: 23.7561,
    lng: 90.374,
  },
];

const ZONES = ["সব", "উত্তর ঢাকা", "মধ্য ঢাকা", "দক্ষিণ ঢাকা"] as const;

const FAQS = [
  {
    q: "বাংলাদেশে কোন চার্জিং কানেক্টর বেশি ব্যবহৃত হয়?",
    a: "অফিসিয়ালি বিক্রি হওয়া বেশিরভাগ EV-তে DC ফাস্ট চার্জিংয়ের জন্য CCS2 এবং AC চার্জিংয়ের জন্য Type 2 পোর্ট থাকে। কিছু রিকন্ডিশন্ড চীনা গাড়িতে GB/T থাকতে পারে — সেক্ষেত্রে অ্যাডাপ্টার লাগে।",
  },
  {
    q: "এই পাতায় কি লাইভ চার্জার স্ট্যাটাস দেখা যায়?",
    a: "না। এখানে শুধু পরিচিত চার্জিং লোকেশনের তালিকা আছে। চার্জার খালি আছে কিনা, কানেক্টর ও রেট জানতে যাওয়ার আগে অপারেটরের সঙ্গে যোগাযোগ করুন।",
  },
  {
    q: "এক চার্জে ঢাকা থেকে চট্টগ্রাম যাওয়া যাবে?",
    a: "দূরত্ব প্রায় ২৫০ কিমি। ৪০০ কিমি+ রেঞ্জের গাড়িতে সম্ভব, তবে মহাসড়কে পাবলিক চার্জার এখনো কম — রওনা হওয়ার আগে ফুল চার্জ করে নিন।",
  },
];

export const Route = createFileRoute("/charging-stations")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      ...ogMeta({ title: TITLE, description: DESC, path: "/charging-stations" }),
    ],
    links: localeLinks("/charging-stations"),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
      breadcrumbLd([
        { name: "হোম", path: "/" },
        { name: "চার্জিং গাইড", path: "/charging" },
        { name: "কাছের চার্জিং স্টেশন", path: "/charging-stations" },
      ]),
    ],
  }),
  component: ChargingStationsPage,
});

// ---- helpers -------------------------------------------------------------

function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const directionsUrl = (s: Station) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`EV charging ${s.name} Dhaka`)}`;

// Schematic map bounds (Dhaka). Pins are placed by area, not exact address.
const MAP = { w: 600, h: 440, minLat: 23.73, maxLat: 23.89, minLng: 90.35, maxLng: 90.47 };
const project = (lat: number, lng: number) => ({
  x: ((lng - MAP.minLng) / (MAP.maxLng - MAP.minLng)) * MAP.w,
  y: ((MAP.maxLat - lat) / (MAP.maxLat - MAP.minLat)) * MAP.h,
});
const inBounds = (p: { lat: number; lng: number }) =>
  p.lat >= MAP.minLat && p.lat <= MAP.maxLat && p.lng >= MAP.minLng && p.lng <= MAP.maxLng;

type GeoState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ok"; lat: number; lng: number }
  | { status: "error"; message: string };

// ---- page ----------------------------------------------------------------

function ChargingStationsPage() {
  const [query, setQuery] = useState("");
  const [zone, setZone] = useState<(typeof ZONES)[number]>("সব");
  const [selectedId, setSelectedId] = useState(STATIONS[0].id);
  const [geo, setGeo] = useState<GeoState>({ status: "idle" });

  const me = useMemo(() => (geo.status === "ok" ? { lat: geo.lat, lng: geo.lng } : null), [geo]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = STATIONS.filter(
      (s) =>
        (zone === "সব" || s.zone === zone) &&
        (!q || s.name.toLowerCase().includes(q) || s.area.includes(q)),
    ).map((s) => ({ ...s, km: me ? distanceKm(me, s) : null }));
    if (me) rows.sort((a, b) => (a.km ?? 0) - (b.km ?? 0));
    return rows;
  }, [query, zone, me]);

  const selected = list.find((s) => s.id === selectedId) ?? list[0];

  function locate() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeo({ status: "error", message: "আপনার ব্রাউজার লোকেশন সাপোর্ট করে না।" });
      return;
    }
    setGeo({ status: "loading" });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setGeo({ status: "ok", ...p });
        const nearest = [...STATIONS].sort((a, b) => distanceKm(p, a) - distanceKm(p, b))[0];
        setSelectedId(nearest.id);
      },
      () =>
        setGeo({
          status: "error",
          message: "লোকেশন পাওয়া যায়নি। অনুমতি দিয়ে আবার চেষ্টা করুন।",
        }),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }

  const zoneCount = (z: (typeof ZONES)[number]) =>
    z === "সব" ? STATIONS.length : STATIONS.filter((s) => s.zone === z).length;

  return (
    <div className="bg-[#F8FAF8] text-[#191C1B]">
      {/* Hero + search */}
      <section className="border-b border-[#BEC9C1] bg-gradient-to-b from-[#E6F2EC] to-[#F8FAF8]">
        <div className="container-page py-12 md:py-16">
          <nav aria-label="breadcrumb" className="mb-4 text-sm text-[#3F4943]">
            <Link to="/" className="hover:text-[#00543B]">
              হোম
            </Link>{" "}
            /{" "}
            <Link to="/charging" className="hover:text-[#00543B]">
              চার্জিং গাইড
            </Link>{" "}
            / <span>কাছের স্টেশন</span>
          </nav>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#DAE5DD] px-3 py-1 text-xs font-semibold text-[#00543B]">
            <span className="h-2 w-2 rounded-full bg-[#00543B]" aria-hidden />
            ঢাকা · {toBnDigits(STATIONS.length)}টি পরিচিত লোকেশন
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight md:text-[44px] md:leading-[50px]">
            আমার কাছের EV চার্জিং স্টেশন
          </h1>
          <p className="mt-3 max-w-2xl text-[#3F4943]">
            ঢাকার পরিচিত EV চার্জিং লোকেশন এক জায়গায়। আপনার লোকেশন দিয়ে কাছের স্টেশন বের করুন,
            তারপর Google Maps-এ দিকনির্দেশনা নিন।
          </p>

          <div className="mt-6 flex flex-col gap-3 md:flex-row">
            <button
              type="button"
              onClick={locate}
              disabled={geo.status === "loading"}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#00543B] px-5 py-3 font-semibold text-white transition-colors duration-[120ms] hover:bg-[#0B6E4F] disabled:opacity-70"
            >
              <LocateFixed className="h-5 w-5" />
              {geo.status === "loading" ? "লোকেশন খোঁজা হচ্ছে…" : "আমার লোকেশন ব্যবহার করুন"}
            </button>
            <label className="relative flex-1">
              <span className="sr-only">এলাকা বা স্টেশন খুঁজুন</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#6F7A73]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="এলাকা বা স্টেশন খুঁজুন — যেমন Gulshan, উত্তরা"
                className="w-full rounded-2xl border border-[#BEC9C1] bg-white py-3 pl-12 pr-4 outline-none transition-colors focus:border-[#00543B] focus:ring-2 focus:ring-[#00543B]/20"
              />
            </label>
          </div>
          {geo.status === "error" && (
            <p role="alert" className="mt-2 text-sm text-[#BA1A1A]">
              {geo.message}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="এলাকা ফিল্টার">
            {ZONES.map((z) => (
              <button
                key={z}
                type="button"
                aria-pressed={zone === z}
                onClick={() => setZone(z)}
                className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors duration-[120ms] ${
                  zone === z
                    ? "border-[#00543B] bg-[#00543B] text-white"
                    : "border-[#BEC9C1] bg-white text-[#3F4943] hover:border-[#00543B]"
                }`}
              >
                {z === "সব" ? "সব এলাকা" : z}{" "}
                <span className="font-mono text-xs opacity-80">{toBnDigits(zoneCount(z))}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Split list + map */}
      <section className="container-page grid gap-6 py-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-display text-xl font-semibold">
              {me ? "কাছাকাছি স্টেশনসমূহ" : "চার্জিং লোকেশন"}
            </h2>
            <span className="font-mono text-xs text-[#3F4943]">
              {toBnDigits(list.length)}টি দেখানো হচ্ছে
            </span>
          </div>
          <ul className="flex flex-col gap-3">
            {list.length === 0 && (
              <li className="rounded-[20px] border border-[#BEC9C1] bg-white p-6 text-center text-sm text-[#3F4943]">
                এই খোঁজে কোনো লোকেশন পাওয়া যায়নি।
              </li>
            )}
            {list.map((s) => {
              const active = selected?.id === s.id;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(s.id)}
                    aria-pressed={active}
                    className={`w-full rounded-[20px] border bg-white p-4 text-left transition-colors duration-[120ms] ${
                      active
                        ? "border-[#00543B] ring-2 ring-[#00543B]/20"
                        : "border-[#BEC9C1] hover:border-[#00543B]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">{s.name}</h3>
                        <p className="text-sm text-[#3F4943]">
                          {s.area}, ঢাকা · {s.zone}
                        </p>
                      </div>
                      {s.km !== null && (
                        <span className="shrink-0 font-mono text-xs tabular-nums text-[#00543B]">
                          ~{toBnDigits(s.km.toFixed(1))} কিমি
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col gap-4">
          <div className="relative overflow-hidden rounded-[20px] border border-[#BEC9C1] bg-[#ECEEEC]">
            <svg
              viewBox={`0 0 ${MAP.w} ${MAP.h}`}
              className="h-auto w-full"
              role="img"
              aria-label="ঢাকার চার্জিং লোকেশনের নকশা-মানচিত্র"
            >
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M40 0H0V40" fill="none" stroke="#D8DAD9" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width={MAP.w} height={MAP.h} fill="url(#grid)" />
              {/* Schematic rivers / lakes */}
              <path
                d="M0 420 C 120 380, 200 430, 320 410 S 520 440, 600 400"
                fill="none"
                stroke="#B9D7E8"
                strokeWidth="18"
              />
              <path
                d="M40 0 C 30 120, 0 220, 20 440"
                fill="none"
                stroke="#B9D7E8"
                strokeWidth="12"
              />
              <path
                d="M560 0 C 540 140, 600 260, 580 440"
                fill="none"
                stroke="#B9D7E8"
                strokeWidth="12"
              />
              {/* Airport road spine */}
              <path
                d="M240 440 L 260 300 L 270 200 L 250 0"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="8"
              />
              {[
                { t: "UTTARA", lat: 23.882, lng: 90.385 },
                { t: "MIRPUR", lat: 23.845, lng: 90.355 },
                { t: "GULSHAN / BANANI", lat: 23.803, lng: 90.41 },
                { t: "TEJGAON", lat: 23.768, lng: 90.395 },
                { t: "DHANMONDI", lat: 23.745, lng: 90.356 },
              ].map((l) => {
                const p = project(l.lat, l.lng);
                return (
                  <text
                    key={l.t}
                    x={p.x}
                    y={p.y}
                    fill="#6F7A73"
                    fontSize="11"
                    fontWeight="700"
                    letterSpacing="1"
                  >
                    {l.t}
                  </text>
                );
              })}
              {list.map((s) => {
                const p = project(s.lat, s.lng);
                const active = selected?.id === s.id;
                return (
                  <g
                    key={s.id}
                    transform={`translate(${p.x} ${p.y})`}
                    onClick={() => setSelectedId(s.id)}
                    className="cursor-pointer"
                  >
                    <title>{s.name}</title>
                    {active && <circle r="22" fill="#00543B" opacity="0.18" />}
                    <circle
                      r={active ? 15 : 12}
                      fill={active ? "#00543B" : "#0B6E4F"}
                      stroke="#fff"
                      strokeWidth="3"
                    />
                    <path d="M1 -7 L-4 1 H0 L-1 7 L4 -1 H0 Z" fill="#fff" />
                  </g>
                );
              })}
              {me &&
                inBounds(me) &&
                (() => {
                  const p = project(me.lat, me.lng);
                  return (
                    <g transform={`translate(${p.x} ${p.y})`}>
                      <title>আপনার লোকেশন</title>
                      <circle r="16" fill="#D97707" opacity="0.2" />
                      <circle r="7" fill="#D97707" stroke="#fff" strokeWidth="3" />
                    </g>
                  );
                })()}
            </svg>
            <p className="absolute bottom-2 left-3 rounded-full bg-white/90 px-3 py-1 text-[11px] text-[#3F4943]">
              নকশা-মানচিত্র · পিন এলাকা অনুযায়ী, সঠিক ঠিকানা নয়
            </p>
          </div>

          {selected && (
            <div className="rounded-[20px] border border-[#BEC9C1] bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#904D00]">
                    নির্বাচিত লোকেশন
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold">{selected.name}</h3>
                  <p className="text-sm text-[#3F4943]">
                    <MapPin className="mr-1 inline h-4 w-4 text-[#00543B]" />
                    {selected.area}, ঢাকা
                    {selected.km !== null && (
                      <> · প্রায় {toBnDigits(selected.km.toFixed(1))} কিমি দূরে</>
                    )}
                  </p>
                </div>
                <a
                  href={directionsUrl(selected)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#00543B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0B6E4F]"
                >
                  <Navigation className="h-4 w-4" /> দিকনির্দেশনা নিন
                </a>
              </div>
              <p className="mt-4 flex gap-2 rounded-2xl bg-[#FFDCC3]/60 p-3 text-sm text-[#4D2600]">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                চার্জারের ধরন, কানেক্টর, রেট ও খোলার সময় আমরা যাচাই করিনি। যাওয়ার আগে অপারেটরের
                সঙ্গে নিশ্চিত হয়ে নিন।
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Directory by zone */}
      <section className="border-y border-[#BEC9C1] bg-[#F2F4F2] py-12">
        <div className="container-page">
          <h2 className="font-display text-2xl font-semibold">এলাকা অনুযায়ী চার্জিং ডিরেক্টরি</h2>
          <p className="mt-2 text-[#3F4943]">ঢাকার উত্তর, মধ্য ও দক্ষিণ অংশের পরিচিত লোকেশন।</p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {ZONES.filter((z) => z !== "সব").map((z) => (
              <div key={z} className="rounded-[20px] border border-[#BEC9C1] bg-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{z}</h3>
                  <span className="rounded-full bg-[#DAE5DD] px-2.5 py-0.5 font-mono text-xs text-[#00543B]">
                    {toBnDigits(zoneCount(z))}
                  </span>
                </div>
                <ul className="mt-3 space-y-2 text-sm">
                  {STATIONS.filter((s) => s.zone === z).map((s) => (
                    <li key={s.id}>
                      <a
                        href={directionsUrl(s)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-[#191C1B] hover:text-[#00543B]"
                      >
                        <MapPin className="h-4 w-4 text-[#00543B]" /> {s.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Guide + FAQ */}
      <section className="container-page grid gap-8 py-12 md:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-semibold">বাংলাদেশ EV চার্জিং গাইড</h2>
          <p className="mt-2 text-[#3F4943]">
            বাংলাদেশে বিক্রি হওয়া বেশিরভাগ EV-তে DC ফাস্ট চার্জিংয়ের জন্য CCS2 এবং বাসার
            ওয়ালবক্সের জন্য Type 2 পোর্ট থাকে।
          </p>
          <div className="mt-5 space-y-3">
            <div className="rounded-[20px] border border-[#BEC9C1] bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 font-semibold">
                  <Zap className="h-5 w-5 text-[#D97707]" /> পাবলিক DC ফাস্ট
                </h3>
                <span className="font-mono text-sm text-[#904D00]">৫০–১২০ kW</span>
              </div>
              <p className="mt-2 text-sm text-[#3F4943]">
                বেশিরভাগ EV ৩০%→৮০% প্রায় ৩০ মিনিটে। লম্বা যাত্রা ও দ্রুত টপ-আপের জন্য।
              </p>
            </div>
            <div className="rounded-[20px] border border-[#BEC9C1] bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 font-semibold">
                  <Home className="h-5 w-5 text-[#00543B]" /> হোম AC (৭–১১ kW)
                </h3>
                <span className="font-mono text-sm text-[#00543B]">৳৭.৬৪/kWh</span>
              </div>
              <p className="mt-2 text-sm text-[#3F4943]">
                BERC-এর EV ট্যারিফে সারারাতে ফুল চার্জ। বিস্তারিত{" "}
                <Link to="/charging" className="font-semibold text-[#00543B] underline">
                  চার্জিং গাইডে
                </Link>
                ।
              </p>
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-display text-2xl font-semibold">সাধারণ প্রশ্নাবলি</h2>
          <div className="mt-5 divide-y divide-[#BEC9C1] overflow-hidden rounded-[20px] border border-[#BEC9C1] bg-white">
            {FAQS.map((f) => (
              <details key={f.q} className="group p-5">
                <summary className="cursor-pointer font-semibold">{f.q}</summary>
                <p className="mt-3 text-sm text-[#3F4943]">{f.a}</p>
              </details>
            ))}
          </div>
          <Link
            to="/calculator"
            className="mt-5 inline-flex items-center gap-2 font-semibold text-[#00543B] hover:underline"
          >
            চার্জিং খরচ হিসাব করুন →
          </Link>
        </div>
      </section>
    </div>
  );
}
