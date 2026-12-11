import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  Plus,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import type { TranslationDictionary } from '../../i18n/translations';
import type { AimaRide, TabId } from '../../types';

interface AimaRidesSectionProps {
  t: TranslationDictionary;
  onNavigate: (tab: TabId) => void;
}

const SAMPLE_RIDES: Omit<AimaRide, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'sample_ride_lisbon_setubal',
    departurePoint: 'Lisbon (Martim Moniz)',
    destinationCenter: 'Setúbal AIMA',
    tripDate: '2026-12-18',
    departureTime: '06:45',
    driverId: 'sample_driver_bikash',
    driverName: 'Bikash Tamang',
    driverVerified: true,
    vehicleModel: 'Toyota Corolla Touring',
    totalSeats: 4,
    availableSeats: 3,
    costPerSeat: 15,
    isSample: true,
  },
  {
    id: 'sample_ride_lisbon_faro',
    departurePoint: 'Lisbon (Gare do Oriente)',
    destinationCenter: 'Faro AIMA',
    tripDate: '2026-12-21',
    departureTime: '05:30',
    driverId: 'sample_driver_carlos',
    driverName: 'Carlos Teixeira',
    driverVerified: true,
    vehicleModel: 'Peugeot 5008 (7-seater)',
    totalSeats: 5,
    availableSeats: 4,
    costPerSeat: 32,
    isSample: true,
  },
  {
    id: 'sample_ride_porto_braga',
    departurePoint: 'Porto (Campanhã)',
    destinationCenter: 'Braga AIMA',
    tripDate: '2026-12-22',
    departureTime: '07:15',
    driverId: 'sample_driver_suresh',
    driverName: 'Suresh Magar',
    driverVerified: true,
    vehicleModel: 'Renault Megane Estate',
    totalSeats: 3,
    availableSeats: 2,
    costPerSeat: 12,
    isSample: true,
  },
];

export function AimaRidesSection({ t, onNavigate }: AimaRidesSectionProps) {
  const { user, authReady, profile, isAdmin } = useAuth();
  const [firestoreRides, setFirestoreRides] = useState<AimaRide[]>([]);
  const [hasFirestoreRides, setHasFirestoreRides] = useState(false);
  const [reservedRideIds, setReservedRideIds] = useState<Set<string>>(new Set());

  const [previewDriverMode, setPreviewDriverMode] = useState(false);
  const [syncingSamples, setSyncingSamples] = useState(false);
  const [reservingId, setReservingId] = useState<string | null>(null);
  const [rideBannerMsg, setRideBannerMsg] = useState('');
  const [rideErrorMsg, setRideErrorMsg] = useState('');

  // Post a ride modal state
  const [showPostModal, setShowPostModal] = useState(false);
  const [postingRide, setPostingRide] = useState(false);
  const [postError, setPostError] = useState('');
  const [rideForm, setRideForm] = useState({
    departurePoint: '',
    destinationCenter: '',
    tripDate: '2026-12-24',
    departureTime: '06:30',
    vehicleModel: '',
    totalSeats: 3,
    costPerSeat: 18,
  });

  useEffect(() => {
    const q = query(
      collection(db, 'aima_rides'),
      orderBy('tripDate', 'asc'),
      limit(25)
    );
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AimaRide, 'id'>),
        }));
        setFirestoreRides(docs);
        setHasFirestoreRides(docs.length > 0);
      },
      (error) => {
        console.warn('AIMA rides read issue:', error);
      }
    );
    return unsub;
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setReservedRideIds(new Set());
      return;
    }

    const q = query(
      collection(db, 'users', user.uid, 'rideBookings'),
      limit(25)
    );
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const ids = new Set<string>();
        snapshot.docs.forEach((d) => {
          ids.add(d.id);
        });
        setReservedRideIds(ids);
      },
      (error) => {
        console.warn('Ride bookings read issue:', error);
      }
    );
    return unsub;
  }, [authReady, user]);

  const isActualVerifiedDriver = Boolean(
    profile?.role === 'Verified Driver' &&
      profile?.verificationStatus === 'verified'
  );

  const canPostRide = Boolean(
    user && user.emailVerified && (isActualVerifiedDriver || isAdmin || previewDriverMode)
  );

  const ensureSampleRidesInFirestore = async () => {
    if (!user || !user.emailVerified) return;
    setSyncingSamples(true);
    try {
      const batch = writeBatch(db);
      let pendingWrites = 0;
      for (const sample of SAMPLE_RIDES) {
        const ref = doc(db, 'aima_rides', sample.id);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          batch.set(ref, {
            departurePoint: sample.departurePoint,
            destinationCenter: sample.destinationCenter,
            tripDate: sample.tripDate,
            departureTime: sample.departureTime,
            driverId: sample.driverId,
            driverName: sample.driverName,
            driverVerified: true,
            vehicleModel: sample.vehicleModel,
            totalSeats: sample.totalSeats,
            availableSeats: sample.totalSeats,
            costPerSeat: sample.costPerSeat,
            isSample: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          pendingWrites += 1;
        }
      }
      if (pendingWrites > 0) {
        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'aima_rides');
    } finally {
      setSyncingSamples(false);
    }
  };

  const handleReserveSeat = async (ride: AimaRide) => {
    setRideBannerMsg('');
    setRideErrorMsg('');

    if (!user || !user.emailVerified) {
      setRideErrorMsg(t.common.signInRequired);
      return;
    }

    if (reservedRideIds.has(ride.id)) return;

    setReservingId(ride.id);
    try {
      if (!hasFirestoreRides) {
        await ensureSampleRidesInFirestore();
      }

      const rideRef = doc(db, 'aima_rides', ride.id);
      const bookingRef = doc(db, 'aima_rides', ride.id, 'bookings', user.uid);
      const userBookingRef = doc(db, 'users', user.uid, 'rideBookings', ride.id);
      const passengerName = (
        profile?.fullName ||
        user.displayName ||
        user.email?.split('@')[0] ||
        'Community Member'
      ).slice(0, 100);

      await runTransaction(db, async (tx) => {
        const rideSnap = await tx.get(rideRef);
        if (!rideSnap.exists()) {
          throw new Error('Ride not found.');
        }
        const bookingSnap = await tx.get(bookingRef);
        if (bookingSnap.exists()) {
          throw new Error('You have already reserved a seat on this trip.');
        }
        const currentSeats = rideSnap.data().availableSeats as number;
        if (currentSeats <= 0) {
          throw new Error('No seats remaining on this trip.');
        }

        tx.update(rideRef, {
          availableSeats: currentSeats - 1,
          updatedAt: serverTimestamp(),
        });
        const bookingPayload = {
          rideId: ride.id,
          userId: user.uid,
          passengerName,
          seatsReserved: 1,
          createdAt: serverTimestamp(),
        };
        tx.set(bookingRef, bookingPayload);
        tx.set(userBookingRef, bookingPayload);
      });

      setRideBannerMsg(t.services.rides.seatReservedMsg);
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message.includes('already reserved') ||
          error.message.includes('No seats remaining'))
      ) {
        setRideErrorMsg(error.message);
      } else {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `aima_rides/${ride.id}/bookings/${user.uid}`
        );
      }
    } finally {
      setReservingId(null);
    }
  };

  const handlePostRide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) {
      setPostError(t.common.signInRequired);
      return;
    }

    const departure = rideForm.departurePoint.trim().slice(0, 100);
    const destination = rideForm.destinationCenter.trim().slice(0, 100);
    const vehicle = rideForm.vehicleModel.trim().slice(0, 80);
    const seats = Math.max(1, Math.min(8, Math.round(Number(rideForm.totalSeats))));
    const cost = Math.max(0, Math.min(300, Number(rideForm.costPerSeat)));

    if (departure.length < 2 || destination.length < 2 || vehicle.length < 2) {
      setPostError('Please complete departure, destination, and vehicle details.');
      return;
    }

    setPostingRide(true);
    setPostError('');
    try {
      if (!hasFirestoreRides) {
        await ensureSampleRidesInFirestore();
      }

      const driverName = (
        profile?.fullName ||
        user.displayName ||
        user.email?.split('@')[0] ||
        'Community Driver'
      ).slice(0, 100);

      await addDoc(collection(db, 'aima_rides'), {
        departurePoint: departure,
        destinationCenter: destination,
        tripDate: rideForm.tripDate,
        departureTime: rideForm.departureTime,
        driverId: user.uid,
        driverName,
        driverVerified: isActualVerifiedDriver || isAdmin,
        vehicleModel: vehicle,
        totalSeats: seats,
        availableSeats: seats,
        costPerSeat: cost,
        isSample: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setShowPostModal(false);
      setRideForm({
        departurePoint: '',
        destinationCenter: '',
        tripDate: '2026-12-24',
        departureTime: '06:30',
        vehicleModel: '',
        totalSeats: 3,
        costPerSeat: 18,
      });
      setRideBannerMsg(t.services.rides.ridePostedMsg);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'aima_rides');
    } finally {
      setPostingRide(false);
    }
  };

  const displayedRides: AimaRide[] = hasFirestoreRides
    ? firestoreRides
    : SAMPLE_RIDES;

  return (
    <div className="space-y-4">
      {/* Prominent Safety Notice */}
      <section className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-xs sm:text-sm font-semibold text-amber-950 leading-relaxed pt-1">
          {t.services.rides.safetyBanner}
        </p>
      </section>

      {/* Header & Driver Preview Toggle / Post Ride Action */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              {t.services.rides.boardTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t.services.rides.boardSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!hasFirestoreRides && user && user.emailVerified && (
              <button
                type="button"
                onClick={() => void ensureSampleRidesInFirestore()}
                disabled={syncingSamples}
                className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
              >
                {syncingSamples ? t.common.loading : t.services.rides.syncSamplesBtn}
              </button>
            )}

            {canPostRide && (
              <button
                type="button"
                onClick={() => {
                  setPostError('');
                  setShowPostModal(true);
                }}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F2342] text-white text-xs sm:text-sm font-semibold hover:bg-[#16315C]"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>{t.services.rides.postRideBtn}</span>
              </button>
            )}
          </div>
        </div>

        {/* Preview Driver Toggle for non-verified accounts */}
        {!isActualVerifiedDriver && !isAdmin && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <label className="inline-flex items-center gap-2.5 cursor-pointer select-none min-h-[40px]">
              <input
                type="checkbox"
                checked={previewDriverMode}
                onChange={(e) => setPreviewDriverMode(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#0F2342] focus:ring-[#0F2342]"
              />
              <span className="text-xs font-semibold text-slate-700">
                {t.services.rides.previewDriverToggleLabel}
              </span>
            </label>
            {previewDriverMode && (!user || !user.emailVerified) && (
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="text-xs font-semibold text-[#0F2342] underline underline-offset-4"
              >
                {t.common.goToProfile}
              </button>
            )}
          </div>
        )}
      </section>

      {rideBannerMsg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center gap-2 text-sm font-medium text-emerald-900">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{rideBannerMsg}</span>
        </div>
      )}

      {rideErrorMsg && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-amber-950">
          <span>{rideErrorMsg}</span>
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

      {/* Rides Grid */}
      {displayedRides.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-600">
          {t.services.rides.emptyRides}
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {displayedRides.map((ride) => {
            const isBooked = reservedRideIds.has(ride.id);
            const isFull = ride.availableSeats <= 0;
            return (
              <article
                key={ride.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Route Header & Price */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-base font-bold text-slate-900 leading-snug">
                        <span>{ride.departurePoint}</span>
                        <ArrowRight className="w-4 h-4 text-[#0F2342] shrink-0" />
                        <span className="text-[#0F2342]">
                          {ride.destinationCenter}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1 font-mono-tabular">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {ride.tripDate}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-slate-800">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {ride.departureTime}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono-tabular text-lg font-bold text-[#0F2342]">
                        €{ride.costPerSeat}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {t.services.rides.perSeatLabel}
                      </div>
                    </div>
                  </div>

                  {/* Driver & Vehicle */}
                  <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {ride.driverName}
                      </span>
                      {ride.driverVerified ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{t.services.rides.driverBadgeVerified}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                          <span>{t.services.rides.driverBadgePreview}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Car className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span>{ride.vehicleModel}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-800 tabular-nums">
                        <Users className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span>
                          {isFull
                            ? t.services.rides.fullBadge
                            : t.services.rides.seatsLeft(ride.availableSeats)}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                {isBooked ? (
                  <div className="w-full min-h-[46px] rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{t.services.rides.reservedBadge}</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isFull || reservingId === ride.id}
                    onClick={() => void handleReserveSeat(ride)}
                    className="w-full min-h-[46px] rounded-xl bg-[#0F2342] text-white text-sm font-semibold px-4 py-2.5 hover:bg-[#16315C] active:scale-[0.99] transition-all disabled:opacity-45"
                  >
                    {reservingId === ride.id
                      ? t.common.loading
                      : isFull
                      ? t.services.rides.fullBadge
                      : t.services.rides.reserveSeatBtn}
                  </button>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* Post a Ride Modal */}
      {showPostModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="post-ride-modal-title"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4">
            <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto sm:hidden" />
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h3
                  id="post-ride-modal-title"
                  className="text-lg font-bold text-slate-900"
                >
                  {t.services.rides.modalTitle}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  {t.services.rides.modalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPostModal(false)}
                aria-label={t.common.close}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePostRide} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.services.rides.departureLabel}
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={rideForm.departurePoint}
                  onChange={(e) =>
                    setRideForm((f) => ({ ...f, departurePoint: e.target.value }))
                  }
                  placeholder={t.services.rides.departurePlaceholder}
                  className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.services.rides.destinationLabel}
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={rideForm.destinationCenter}
                  onChange={(e) =>
                    setRideForm((f) => ({
                      ...f,
                      destinationCenter: e.target.value,
                    }))
                  }
                  placeholder={t.services.rides.destinationPlaceholder}
                  className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.services.rides.dateLabel}
                  </label>
                  <input
                    type="date"
                    required
                    value={rideForm.tripDate}
                    onChange={(e) =>
                      setRideForm((f) => ({ ...f, tripDate: e.target.value }))
                    }
                    className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm font-mono-tabular bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.services.rides.timeLabel}
                  </label>
                  <input
                    type="time"
                    required
                    value={rideForm.departureTime}
                    onChange={(e) =>
                      setRideForm((f) => ({ ...f, departureTime: e.target.value }))
                    }
                    className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm font-mono-tabular bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.services.rides.vehicleLabel}
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={rideForm.vehicleModel}
                  onChange={(e) =>
                    setRideForm((f) => ({ ...f, vehicleModel: e.target.value }))
                  }
                  placeholder={t.services.rides.vehiclePlaceholder}
                  className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.services.rides.seatsLabel}
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={8}
                    value={rideForm.totalSeats}
                    onChange={(e) =>
                      setRideForm((f) => ({
                        ...f,
                        totalSeats: Number(e.target.value),
                      }))
                    }
                    className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.services.rides.costLabel}
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={300}
                    step="1"
                    value={rideForm.costPerSeat}
                    onChange={(e) =>
                      setRideForm((f) => ({
                        ...f,
                        costPerSeat: Number(e.target.value),
                      }))
                    }
                    className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm font-mono-tabular"
                  />
                </div>
              </div>

              {postError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                  {postError}
                </p>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="flex-1 min-h-[46px] rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={postingRide}
                  className="flex-1 min-h-[46px] rounded-xl bg-[#0F2342] text-white text-sm font-semibold hover:bg-[#16315C] disabled:opacity-50"
                >
                  {postingRide
                    ? t.common.submitting
                    : t.services.rides.publishRideBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
