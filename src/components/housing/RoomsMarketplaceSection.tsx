import React, { useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Building2,
  Check,
  Flag,
  MapPin,
  MessageCircle,
  Zap,
} from 'lucide-react';
import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import type { HousingTranslationBlock } from '../../i18n/housingTranslations';
import type { TranslationDictionary } from '../../i18n/translations';
import type { HousingListing, PortugalCity, TabId } from '../../types';

export const SAMPLE_HOUSING_LISTINGS: Omit<
  HousingListing,
  'createdAt' | 'updatedAt'
>[] = [
  {
    id: 'sample_housing_lisbon_arroios',
    title: 'Sunny Private Room near Arroios Metro',
    neighborhood: 'Arroios',
    city: 'Lisbon',
    monthlyRent: 450,
    roomType: 'Private Room',
    photoUrl: '/src/assets/images/housing_lisbon_room_1796974352195.jpg',
    billsIncluded: true,
    writtenContract: true,
    juntaAllowed: true,
    description:
      'Quiet 3-bedroom flat 3 minutes from Arroios Metro (Green Line). Desk, wardrobe, shared kitchen, Finanças receipts issued monthly.',
    whatsapp: '+351912345101',
    posterId: 'sample_landlord_joana',
    posterName: 'Joana Ferreira',
    posterVerified: true,
    reportCount: 0,
    isSample: true,
  },
  {
    id: 'sample_housing_porto_campanha',
    title: 'Modern Studio (T0) by Campanhã Station',
    neighborhood: 'Campanhã',
    city: 'Porto',
    monthlyRent: 590,
    roomType: 'Studio / T0',
    photoUrl: '/src/assets/images/housing_porto_studio_1796974351457.jpg',
    billsIncluded: false,
    writtenContract: true,
    juntaAllowed: true,
    description:
      'Independent studio ideal for a couple or solo professional. Equipped kitchenette, 5-minute walk to Campanhã metro and train hub.',
    whatsapp: '+351912345102',
    posterId: 'sample_landlord_rui',
    posterName: 'Rui Monteiro',
    posterVerified: true,
    reportCount: 0,
    isSample: true,
  },
  {
    id: 'sample_housing_braga_gualtar',
    title: 'Spacious 1-Bedroom (T1) Flat in Gualtar',
    neighborhood: 'Gualtar',
    city: 'Braga',
    monthlyRent: 620,
    roomType: '1-Bedroom / T1',
    photoUrl: '/src/assets/images/housing_braga_t1_1796974352637.jpg',
    billsIncluded: false,
    writtenContract: true,
    juntaAllowed: true,
    description:
      'Bright T1 apartment near University of Minho with balcony, dining area, and 12-month registered lease for AIMA address proof.',
    whatsapp: '+351912345103',
    posterId: 'sample_landlord_sita',
    posterName: 'Sita Adhikari',
    posterVerified: true,
    reportCount: 0,
    isSample: true,
  },
  {
    id: 'sample_housing_lisbon_lumiar',
    title: 'Clean Shared Twin Room in Lumiar',
    neighborhood: 'Lumiar',
    city: 'Lisbon',
    monthlyRent: 320,
    roomType: 'Shared Room',
    photoUrl: '/src/assets/images/housing_lisbon_shared_1796974352140.jpg',
    billsIncluded: true,
    writtenContract: true,
    juntaAllowed: false,
    description:
      'Price per bed in a clean furnished twin room close to Yellow Line Metro and Continente supermarket. Water, electricity, and Wi-Fi included.',
    whatsapp: '+351912345104',
    posterId: 'sample_landlord_manoj',
    posterName: 'Manoj Karki',
    posterVerified: false,
    reportCount: 0,
    isSample: true,
  },
];

interface RoomsMarketplaceSectionProps {
  listings: HousingListing[];
  hasFirestoreData: boolean;
  cityFilter: 'All' | PortugalCity;
  searchQuery: string;
  onRefresh: () => Promise<void>;
  onNavigate: (tab: TabId) => void;
  t: TranslationDictionary;
  ht: HousingTranslationBlock;
}

export function RoomsMarketplaceSection({
  listings,
  hasFirestoreData,
  cityFilter,
  searchQuery,
  onRefresh,
  onNavigate,
  t,
  ht,
}: RoomsMarketplaceSectionProps) {
  const { user } = useAuth();
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());
  const [reportedIds, setReportedIds] = useState<Set<string>>(new Set());
  const [reportingId, setReportingId] = useState<string | null>(null);
  const [syncingSamples, setSyncingSamples] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const ensureSamplesInFirestore = async () => {
    if (!user || !user.emailVerified) return;
    setSyncingSamples(true);
    try {
      const batch = writeBatch(db);
      let pending = 0;
      for (const sample of SAMPLE_HOUSING_LISTINGS) {
        const ref = doc(db, 'housing_listings', sample.id);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          batch.set(ref, {
            title: sample.title,
            neighborhood: sample.neighborhood,
            city: sample.city,
            monthlyRent: sample.monthlyRent,
            roomType: sample.roomType,
            photoUrl: sample.photoUrl,
            billsIncluded: sample.billsIncluded,
            writtenContract: sample.writtenContract,
            juntaAllowed: sample.juntaAllowed,
            description: sample.description,
            whatsapp: sample.whatsapp,
            posterId: sample.posterId,
            posterName: sample.posterName,
            posterVerified: sample.posterVerified,
            reportCount: 0,
            isSample: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          pending += 1;
        }
      }
      if (pending > 0) {
        await batch.commit();
        await onRefresh();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'housing_listings');
    } finally {
      setSyncingSamples(false);
    }
  };

  const handleReportScam = async (listing: HousingListing) => {
    setFeedbackMsg('');
    setErrorMsg('');

    if (!user || !user.emailVerified) {
      setErrorMsg(t.common.signInRequired);
      return;
    }

    setReportingId(listing.id);
    try {
      if (!hasFirestoreData) {
        await ensureSamplesInFirestore();
      }

      const listingRef = doc(db, 'housing_listings', listing.id);
      const reportRef = doc(db, 'housing_listings', listing.id, 'reports', user.uid);

      await runTransaction(db, async (tx) => {
        const listingSnap = await tx.get(listingRef);
        if (!listingSnap.exists()) {
          throw new Error('Listing not found.');
        }
        const reportSnap = await tx.get(reportRef);
        if (reportSnap.exists()) {
          throw new Error('You have already reported this listing.');
        }
        const currentCount = (listingSnap.data().reportCount as number) || 0;
        tx.update(listingRef, {
          reportCount: currentCount + 1,
          updatedAt: serverTimestamp(),
        });
        tx.set(reportRef, {
          reporterId: user.uid,
          createdAt: serverTimestamp(),
        });
      });

      setReportedIds((prev) => new Set(prev).add(listing.id));
      setFeedbackMsg(ht.rooms.reportSuccessMsg);
      await onRefresh();
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes('already reported')
      ) {
        setReportedIds((prev) => new Set(prev).add(listing.id));
        setErrorMsg(error.message);
      } else {
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `housing_listings/${listing.id}`
        );
      }
    } finally {
      setReportingId(null);
    }
  };

  const activeListings = hasFirestoreData ? listings : SAMPLE_HOUSING_LISTINGS;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = activeListings.filter((item) => {
    if (cityFilter !== 'All' && item.city !== cityFilter) return false;
    if (!normalizedQuery) return true;
    return (
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.neighborhood.toLowerCase().includes(normalizedQuery) ||
      item.city.toLowerCase().includes(normalizedQuery) ||
      item.roomType.toLowerCase().includes(normalizedQuery)
    );
  });

  const buildWhatsappHref = (listing: HousingListing) => {
    const digits = listing.whatsapp.replace(/[^0-9]/g, '');
    const msg = encodeURIComponent(
      ht.rooms.whatsappMessageTemplate(listing.title, t.cities[listing.city])
    );
    return `https://wa.me/${digits}?text=${msg}`;
  };

  return (
    <div className="space-y-4">
      {!hasFirestoreData && user && user.emailVerified && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => void ensureSamplesInFirestore()}
            disabled={syncingSamples}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            {syncingSamples ? t.common.loading : ht.rooms.syncSamplesBtn}
          </button>
        </div>
      )}

      {feedbackMsg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs sm:text-sm font-medium text-emerald-900">
          {feedbackMsg}
        </div>
      )}

      {errorMsg && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-amber-950">
          <span>{errorMsg}</span>
          {(!user || !user.emailVerified) && (
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#0F2342] text-white text-xs font-semibold"
            >
              {t.common.goToProfile}
            </button>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-600">
          {ht.rooms.emptyState}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((listing) => {
            const imgFailed = failedImages.has(listing.id) || !listing.photoUrl;
            const isFlagged = listing.reportCount >= 3;
            const alreadyReported = reportedIds.has(listing.id);

            return (
              <article
                key={listing.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Property Photo */}
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                    {!imgFailed ? (
                      <img
                        src={listing.photoUrl}
                        alt={listing.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => new Set(prev).add(listing.id))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-200 via-slate-100 to-slate-200 flex flex-col items-center justify-center gap-2 text-slate-500 p-4 text-center">
                        <Building2 className="w-8 h-8 text-[#0F2342]/60" />
                        <span className="text-xs font-semibold text-slate-600">
                          {listing.neighborhood}, {t.cities[listing.city]}
                        </span>
                      </div>
                    )}

                    <div className="absolute top-3 left-3">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#0F2342]/90 backdrop-blur-xs text-white text-xs font-semibold">
                        {ht.rooms.roomTypes[listing.roomType]}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 sm:p-5 space-y-3">
                    {isFlagged && (
                      <div className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 flex items-center gap-2 text-xs font-semibold text-amber-950">
                        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                        <span>{ht.rooms.flaggedWarning(listing.reportCount)}</span>
                      </div>
                    )}

                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <h3 className="text-base font-bold text-slate-900 leading-snug">
                          {listing.title}
                        </h3>
                        <div className="text-xs text-slate-600 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#0F2342] shrink-0" />
                          <span className="truncate">
                            {listing.neighborhood}, {t.cities[listing.city]}
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-mono-tabular text-lg font-bold text-[#0F2342]">
                          €{listing.monthlyRent}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {ht.rooms.perMonth}
                        </div>
                      </div>
                    </div>

                    {listing.description && (
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {listing.description}
                      </p>
                    )}

                    {/* Key Legal & Practical Badges */}
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {listing.billsIncluded && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 text-slate-800 text-xs font-medium">
                          <Zap className="w-3 h-3 text-[#0F2342] shrink-0" />
                          <span>{ht.rooms.billsIncluded}</span>
                        </span>
                      )}
                      {listing.writtenContract && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                          <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span>{ht.rooms.writtenContract}</span>
                        </span>
                      )}
                      {listing.juntaAllowed && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                          <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span>{ht.rooms.juntaAllowed}</span>
                        </span>
                      )}
                    </div>

                    {/* Poster Identity & Verification */}
                    <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-900">
                        {listing.posterName}
                      </span>
                      {listing.posterVerified ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
                          <BadgeCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{ht.rooms.verifiedPoster}</span>
                        </span>
                      ) : (
                        <span className="text-slate-500 font-medium">
                          {ht.rooms.memberPoster}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="px-4 sm:px-5 pb-4 sm:pb-5 flex items-center gap-2">
                  <a
                    href={buildWhatsappHref(listing)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 text-white text-xs sm:text-sm font-semibold px-3.5 py-2.5 hover:bg-emerald-800 active:scale-[0.99] transition-all"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span className="whitespace-nowrap">
                      {ht.rooms.contactWhatsappBtn}
                    </span>
                  </a>

                  <button
                    type="button"
                    disabled={alreadyReported || reportingId === listing.id}
                    onClick={() => void handleReportScam(listing)}
                    className="min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold px-3 py-2.5 hover:bg-amber-50 hover:border-amber-300 hover:text-amber-900 disabled:opacity-50 whitespace-nowrap"
                  >
                    <Flag className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {alreadyReported
                        ? ht.rooms.reportedBtn
                        : ht.rooms.reportScamBtn}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
