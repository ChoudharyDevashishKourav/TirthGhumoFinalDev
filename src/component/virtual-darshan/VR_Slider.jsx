"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import Image from "next/image";

// ─── Mock Data ────────────────────────────────────────────────────────────────

const PACKAGES = [
  {
    id: "char-dham",
    title: "Char Dham Yatra",
    prices: [
      { label: "Per Temple", amount: 199 },
      { label: "Package", amount: 699 },
    ],
    temples: [
      {
        name: "Kedarnath Temple",
        location: "Rudraprayag, Uttarakhand",
        image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=600&q=80",
        description:
          "One of the twelve Jyotirlingas, perched at 3,583 m in the Himalayas. The divine abode of Lord Shiva radiates an unparalleled spiritual energy.",
      },
      {
        name: "Badrinath Temple",
        location: "Chamoli, Uttarakhand",
        image: "https://images.unsplash.com/photo-1588392382834-a891154bca4d?w=600&q=80",
        description:
          "Dedicated to Lord Vishnu, this sacred shrine sits between the Nar and Narayan mountain ranges at an altitude of 3,133 m.",
      },
      {
        name: "Gangotri Temple",
        location: "Uttarkashi, Uttarakhand",
        image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80",
        description:
          "The origin of the holy Ganges, Gangotri is a place of immense devotion situated at 3,048 m on the Greater Himalayas.",
      },
      {
        name: "Yamunotri Temple",
        location: "Uttarkashi, Uttarakhand",
        image: "https://images.unsplash.com/photo-1571401835393-8c5f35328320?w=600&q=80",
        description:
          "The source of the River Yamuna and seat of Goddess Yamuna, set in a dramatic gorge at 3,291 m.",
      },
    ],
  },
  {
    id: "jyotirlinga",
    title: "Jyotirlinga Circuit",
    prices: [
      { label: "Per Temple", amount: 149 },
      { label: "Package", amount: 999 },
    ],
    temples: [
      {
        name: "Somnath Temple",
        location: "Veraval, Gujarat",
        image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=600&q=80",
        description:
          "The first and foremost of all Jyotirlingas, Somnath stands majestically on the shores of the Arabian Sea.",
      },
      {
        name: "Kashi Vishwanath",
        location: "Varanasi, Uttar Pradesh",
        image: "https://images.unsplash.com/photo-1561361058-c24cecae35ca?w=600&q=80",
        description:
          "The most sacred of Shiva temples, located in the eternal city of Varanasi on the banks of the Ganges.",
      },
      {
        name: "Omkareshwar Temple",
        location: "Khandwa, Madhya Pradesh",
        image: "https://images.unsplash.com/photo-1609920658906-8223bd289001?w=600&q=80",
        description:
          "Situated on the island of Mandhata in the Narmada river, this Jyotirlinga is shaped like the sacred Om symbol.",
      },
      {
        name: "Mahakaleshwar",
        location: "Ujjain, Madhya Pradesh",
        image: "https://images.unsplash.com/photo-1585135497273-1a86b09fe70e?w=600&q=80",
        description:
          "The only south-facing Jyotirlinga, Mahakaleshwar is revered as the lord of time and death.",
      },
      {
        name: "Trimbakeshwar",
        location: "Nashik, Maharashtra",
        image: "https://images.unsplash.com/photo-1582126992941-cf5cdaec3f78?w=600&q=80",
        description:
          "Near the source of the Godavari river, this temple is unique for having a Lingam with three faces.",
      },
    ],
  },
  {
    id: "shakti-peetha",
    title: "Shakti Peetha Trail",
    prices: [
      { label: "Per Temple", amount: 179 },
      { label: "Package", amount: 799 },
    ],
    temples: [
      {
        name: "Vaishno Devi Temple",
        location: "Reasi, Jammu & Kashmir",
        image: "https://images.unsplash.com/photo-1599030400136-e5793e3e3d4c?w=600&q=80",
        description:
          "One of the most visited pilgrimage sites in India, Vaishno Devi is nestled in the Trikuta Mountains at 5,200 feet.",
      },
      {
        name: "Kamakhya Temple",
        location: "Guwahati, Assam",
        image: "https://images.unsplash.com/photo-1610879819839-3dc84aabc1e0?w=600&q=80",
        description:
          "One of the most powerful Shakti Peethas, Kamakhya sits atop the Nilachal Hill overlooking the Brahmaputra river.",
      },
      {
        name: "Dakshineswar Kali Temple",
        location: "Kolkata, West Bengal",
        image: "https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=600&q=80",
        description:
          "A famous Kali temple on the eastern bank of the Hooghly River, associated with Sri Ramakrishna Paramahamsa.",
      },
    ],
  },
  {
    id: "south-india",
    title: "South India Temples",
    prices: [
      { label: "Per Temple", amount: 129 },
      { label: "Package", amount: 549 },
    ],
    temples: [
      {
        name: "Meenakshi Amman Temple",
        location: "Madurai, Tamil Nadu",
        image: "https://images.unsplash.com/photo-1582483459989-9e45d0c8e7c2?w=600&q=80",
        description:
          "A historic Hindu temple with awe-inspiring Dravidian architecture, featuring 14 magnificent gopurams adorned with thousands of sculptures.",
      },
      {
        name: "Tirupati Balaji",
        location: "Tirupati, Andhra Pradesh",
        image: "https://images.unsplash.com/photo-1598977671738-0e1fddc2c20f?w=600&q=80",
        description:
          "The richest and most-visited temple in the world, dedicated to Lord Venkateswara atop the Tirumala Hills.",
      },
      {
        name: "Brihadeeswarar Temple",
        location: "Thanjavur, Tamil Nadu",
        image: "https://images.unsplash.com/photo-1597766355197-54c62d41b50c?w=600&q=80",
        description:
          "A UNESCO World Heritage Site and masterpiece of Chola architecture, this temple's vimana rises to 66 metres.",
      },
      {
        name: "Ranganathaswamy Temple",
        location: "Srirangam, Tamil Nadu",
        image: "https://images.unsplash.com/photo-1566896546793-8b5d7ce23c7b?w=600&q=80",
        description:
          "The world's largest functioning Hindu temple, spread over 156 acres and dedicated to Lord Ranganatha.",
      },
    ],
  },
  {
    id: "panch-kedar",
    title: "Panch Kedar Journey",
    prices: [
      { label: "Per Temple", amount: 219 },
      { label: "Package", amount: 899 },
    ],
    temples: [
      {
        name: "Kedarnath Temple",
        location: "Rudraprayag, Uttarakhand",
        image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=600&q=80",
        description: "The principal shrine of the Panch Kedar, where Shiva's hump is said to be enshrined.",
      },
      {
        name: "Tungnath Temple",
        location: "Rudraprayag, Uttarakhand",
        image: "https://images.unsplash.com/photo-1571401835393-8c5f35328320?w=600&q=80",
        description: "The highest Shiva temple in the world at 3,680 m, where Shiva's arms are worshipped.",
      },
      {
        name: "Rudranath Temple",
        location: "Chamoli, Uttarakhand",
        image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80",
        description: "Located in a dense forest, this temple enshrines Shiva's face (mukha) amid a stunning alpine setting.",
      },
      {
        name: "Madhyamaheshwar",
        location: "Rudraprayag, Uttarakhand",
        image: "https://images.unsplash.com/photo-1588392382834-a891154bca4d?w=600&q=80",
        description: "Where the navel (nabhi) of Shiva is worshipped, surrounded by pristine meadows and panoramic Himalayan views.",
      },
      {
        name: "Kalpeshwar Temple",
        location: "Chamoli, Uttarakhand",
        image: "https://images.unsplash.com/photo-1609920658906-8223bd289001?w=600&q=80",
        description: "The only Panch Kedar shrine accessible year-round, where Shiva's matted locks (jata) are venerated.",
      },
    ],
  },
  {
    id: "rameshwaram",
    title: "Rameshwaram & Kanya Kumari",
    prices: [
      { label: "Per Temple", amount: 159 },
      { label: "Package", amount: 449 },
    ],
    temples: [
      {
        name: "Ramanathaswamy Temple",
        location: "Rameswaram, Tamil Nadu",
        image: "https://images.unsplash.com/photo-1609920658906-8223bd289001?w=600&q=80",
        description:
          "One of the twelve Jyotirlingas and part of the Char Dham, featuring the longest temple corridor in the world.",
      },
      {
        name: "Kanyakumari Devi Temple",
        location: "Kanyakumari, Tamil Nadu",
        image: "https://images.unsplash.com/photo-1598977671738-0e1fddc2c20f?w=600&q=80",
        description:
          "Perched at the southernmost tip of India where three seas meet, dedicated to the virgin goddess Kanyakumari.",
      },
      {
        name: "Vivekananda Rock Memorial",
        location: "Kanyakumari, Tamil Nadu",
        image: "https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=600&q=80",
        description:
          "A spiritual monument built in honour of Swami Vivekananda, situated on a rock island just off the coast.",
      },
    ],
  },
];

// ─── TempleItem ───────────────────────────────────────────────────────────────

function TempleItem({ temple, isLast }) {
  return (
    <div>
      <div className="flex gap-4 py-4">
        <div className="relative flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden">
          <Image
            src={temple.image}
            alt={temple.name}
            fill
            className="object-cover"
            sizes="80px"
            loading="lazy"
          />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-[#1F2937] text-sm leading-tight">{temple.name}</h4>
          <p className="text-xs text-[#F97316] mt-0.5 font-medium">📍 {temple.location}</p>
          {temple.description && (
            <p className="text-xs text-[#6B7280] mt-1.5 leading-relaxed line-clamp-2">
              {temple.description}
            </p>
          )}
        </div>
      </div>
      {!isLast && <div className="h-px bg-[#E5E7EB]" />}
    </div>
  );
}

// ─── PackageModal ─────────────────────────────────────────────────────────────

function PackageModal({ pkg, onClose }) {
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    closeButtonRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey ? document.activeElement === first : document.activeElement === last) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={`${pkg.title} details`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal panel */}
      <div
        ref={modalRef}
        className="relative bg-white w-full sm:max-w-lg sm:rounded-2xl rounded-t-2xl shadow-2xl
                   max-h-[90vh] flex flex-col animate-slide-up"
      >
        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-[#E5E7EB]">
          <div>
            <p className="text-xs font-semibold text-[#F97316] uppercase tracking-widest mb-1">
              Virtual Darshan
            </p>
            <h2 className="text-xl font-bold text-[#1F2937]">{pkg.title}</h2>
          </div>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            aria-label="Close modal"
            className="ml-4 mt-0.5 w-8 h-8 rounded-full bg-[#F3E8D5] flex items-center justify-center
                       text-[#6B7280] hover:bg-[#F97316] hover:text-white transition-colors flex-shrink-0"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 p-5">
          {/* Pricing badges */}
          <div className="flex flex-wrap gap-2 mb-5">
            {pkg.prices.map((price) => (
              <span
                key={price.label}
                className="inline-flex items-center gap-1.5 bg-[#FFF7ED] text-[#F97316] border border-[#FED7AA]
                           rounded-full px-3.5 py-1.5 text-sm font-semibold"
              >
                <span className="text-xs font-normal text-[#EA580C]">{price.label}</span>
                ₹{price.amount}
              </span>
            ))}
          </div>

          <div className="h-px bg-[#E5E7EB] mb-5" />

          {/* Temple list */}
          <h3 className="text-sm font-bold text-[#1F2937] uppercase tracking-wider mb-1">
            Temples Included
          </h3>
          <div>
            {pkg.temples.map((temple, i) => (
              <TempleItem key={temple.name} temple={temple} isLast={i === pkg.temples.length - 1} />
            ))}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="p-5 border-t border-[#E5E7EB]">
          <button
            className="w-full bg-[#F97316] hover:bg-[#EA580C] text-white font-bold py-3.5 rounded-xl
                       transition-colors duration-200 text-sm tracking-wide shadow-lg shadow-orange-200"
          >
            🙏 Register for Darshan
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── PackageCard ──────────────────────────────────────────────────────────────

function PackageCard({ pkg, onClick }) {
  const previewTemples = pkg.temples.slice(0, 3);
  const remaining = pkg.temples.length - 3;

  return (
    <article
      onClick={onClick}
      className="group cursor-pointer bg-white rounded-2xl border border-[#E5E7EB] shadow-sm
                 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col"
    >
      {/* Top accent bar */}
      <div className="h-1 bg-gradient-to-r from-[#F97316] to-[#FB923C]" />

      <div className="p-5 flex flex-col flex-1 gap-4">
        {/* Title */}
        <h3 className="font-bold text-[#1F2937] text-sm leading-snug group-hover:text-[#F97316] transition-colors">
          {pkg.title}
        </h3>

        {/* Pricing badges */}
        <div className="flex flex-wrap gap-1.5">
          {pkg.prices.map((price) => (
            <span
              key={price.label}
              className="inline-flex items-center gap-1 bg-[#FFF7ED] text-[#EA580C] border border-[#FED7AA]
                         rounded-full px-2.5 py-1 text-xs font-semibold leading-none"
            >
              <span className="font-normal text-[#9A3412] opacity-75">{price.label}</span>
              &nbsp;₹{price.amount}
            </span>
          ))}
        </div>

        <div className="h-px bg-[#E5E7EB]" />

        {/* Temple preview */}
        <div className="flex-1">
          <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-widest mb-2">
            Temples
          </p>
          <ul className="space-y-1">
            {previewTemples.map((t) => (
              <li key={t.name} className="flex items-center gap-1.5 text-xs text-[#1F2937]">
                <span className="text-[#F97316] text-[10px]">✦</span>
                {t.name}
              </li>
            ))}
            {remaining > 0 && (
              <li className="text-xs text-[#F97316] font-semibold pl-4">+{remaining} more</li>
            )}
          </ul>
        </div>

        <div className="h-px bg-[#E5E7EB]" />

        {/* CTA Button */}
        <button
          aria-label={`View details for ${pkg.title}`}
          className="w-full text-center py-2.5 rounded-xl border-2 border-[#F97316] text-[#F97316]
                     hover:bg-[#F97316] hover:text-white font-semibold text-xs transition-colors duration-200"
          onClick={(e) => { e.stopPropagation(); onClick(); }}
        >
          View Details →
        </button>
      </div>
    </article>
  );
}

// ─── VR_Slider (main export) ─────────────────────────────────────────────────

export default function VR_Slider() {
  const sliderRef = useRef(null);
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef(null);

  const onMouseDown = useCallback((e) => {
    if (!sliderRef.current) return;
    setIsDragging(false);
    dragStart.current = { x: e.pageX, scrollLeft: sliderRef.current.scrollLeft };
  }, []);

  const onMouseMove = useCallback((e) => {
    if (!dragStart.current || !sliderRef.current) return;
    const dx = e.pageX - dragStart.current.x;
    if (Math.abs(dx) > 4) setIsDragging(true);
    sliderRef.current.scrollLeft = dragStart.current.scrollLeft - dx;
  }, []);

  const onMouseUp = useCallback(() => { dragStart.current = null; }, []);

  const handleCardClick = useCallback(
    (pkg) => { if (!isDragging) setSelectedPkg(pkg); },
    [isDragging]
  );

  return (
    <>
      <section className="py-12 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Section header */}
          <div className="mb-8">
            <span className="inline-block text-xs font-bold text-[#F97316] uppercase tracking-[0.2em] mb-2">
              ✦ VR Tour Packages
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1F2937]">
              Choose Your Virtual Pilgrimage
            </h2>
            <p className="text-[#6B7280] mt-1.5 text-sm">
              Immersive darshan of sacred temples — from your home, in VR.
            </p>
          </div>

          {/* Slider */}
          <div
            ref={sliderRef}
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
            onMouseLeave={onMouseUp}
            className="flex gap-4 overflow-x-auto pb-4 scroll-smooth select-none
                       [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x snap-mandatory"
            style={{ cursor: isDragging ? "grabbing" : "grab" }}
          >
            {PACKAGES.map((pkg) => (
              <div
                key={pkg.id}
                className="flex-shrink-0 snap-start
                           w-[calc(50%-8px)]
                           sm:w-[calc(33.333%-11px)]
                           lg:w-[calc(20%-13px)]"
              >
                <PackageCard pkg={pkg} onClick={() => handleCardClick(pkg)} />
              </div>
            ))}
            <div className="flex-shrink-0 w-4 lg:hidden" />
          </div>
        </div>
      </section>

      {selectedPkg && (
        <PackageModal pkg={selectedPkg} onClose={() => setSelectedPkg(null)} />
      )}

      <style>{`
        @keyframes slide-up {
          from { transform: translateY(40px); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
        .animate-slide-up {
          animation: slide-up 0.28s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
      `}</style>
    </>
  );
}
