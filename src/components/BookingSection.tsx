import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Car,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  Crosshair,
  ExternalLink,
  ImagePlus,
  MapPin,
  MessageCircle,
  Plane,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/fleetData';
import { TRANSLATIONS } from '../i18n/translations';
import type {
  AirportId,
  AirportTransferDirection,
  FleetVehicle,
  Locale,
  PickupDropoffArea,
  TripDirection,
  TripServiceType,
  VehicleSlug,
} from '../types/rental';
import {
  BOOKING_SERVICE_FEE,
  DRIVER_FEE_PER_DAY,
  buildAppRoute,
  buildWhatsAppDirectBookingMessage,
  buildWhatsAppDirectBookingUrl,
  calculateBookingCostSummary,
  calculatePricelistEstimate,
  formatCompactRupiah,
  formatVehicleRateLabel,
  getBookableVehicles,
  getServiceTypeLabel,
  getTomorrowIso,
  getTripDirectionLabel,
  isValidFutureRentalDate,
  resolveEffectiveAreas,
} from '../utils/bookingLogic';
import {
  clearSessionConsent,
  hasFullConsent,
  loadSessionConsent,
  saveSessionConsent,
  type BookingConsentState,
} from '../utils/consentStorage';
import { BookingConsentGate } from './BookingConsentGate';
import { LegalDocumentModal, type LegalDocKind } from './LegalDocumentModal';
import { LocationPickerModal } from './LocationPickerModal';
import { PriceDisclaimer } from './PriceDisclaimer';
import { VehiclePicture } from './VehiclePicture';

interface BookingSectionProps {
  locale: Locale;
  vehicles: FleetVehicle[];
  selectedVehicleSlug: VehicleSlug;
  onVehicleSlugChange: (slug: VehicleSlug) => void;
  initialServiceType?: TripServiceType;
}

interface OptionalPin {
  lat: number;
  lng: number;
}

interface PhotoAttachment {
  name: string;
  previewUrl: string;
}

export const BookingSection: React.FC<BookingSectionProps> = ({
  locale,
  vehicles,
  selectedVehicleSlug,
  onVehicleSlugChange,
  initialServiceType,
}) => {
  const dict = TRANSLATIONS[locale].booking;
  const passengersUnit = TRANSLATIONS[locale].fleet.passengersUnit;

  // 01. Trip service type
  const [serviceType, setServiceType] = useState<TripServiceType>(
    initialServiceType || 'daily_rental',
  );

  useEffect(() => {
    if (initialServiceType) {
      setServiceType(initialServiceType);
    }
  }, [initialServiceType]);

  // 03. Schedule & location (conditional by serviceType)
  const [rentalDate, setRentalDate] = useState(getTomorrowIso());
  const [pickupTime, setPickupTime] = useState('08:00');
  const [durationDays, setDurationDays] = useState(1);
  const [passengerCount, setPassengerCount] = useState(4);
  const [tourDestination, setTourDestination] = useState('');
  const [additionalStops, setAdditionalStops] = useState<string[]>([]);
  const [newStopInput, setNewStopInput] = useState('');
  const [tripDirection, setTripDirection] = useState<TripDirection>('round_trip');

  // Standard daily / tour locations
  const [pickupArea, setPickupArea] = useState<PickupDropoffArea>('malang_kota');
  const [dropoffArea, setDropoffArea] = useState<PickupDropoffArea>('malang_kota');
  const [addressLandmark, setAddressLandmark] = useState('');

  // Airport transfer specific fields
  const [airportDirection, setAirportDirection] = useState<AirportTransferDirection>('pickup');
  const [airportId, setAirportId] = useState<AirportId>('airport_mlg');
  const [airportCityArea, setAirportCityArea] = useState<PickupDropoffArea>('malang_kota');
  const [flightNumber, setFlightNumber] = useState('');
  const [luggageCount, setLuggageCount] = useState(2);
  const [returnDate, setReturnDate] = useState(getTomorrowIso());
  const [returnTime, setReturnTime] = useState('14:00');

  // Optional extras (collapsed by default — never required!)
  const [showOptionalExtras, setShowOptionalExtras] = useState(false);
  const [optionalPin, setOptionalPin] = useState<OptionalPin | null>(null);
  const [optionalPhoto, setOptionalPhoto] = useState<PhotoAttachment | null>(null);
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // 04. Customer information (minimal: Name + WhatsApp + optional Notes)
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [waResult, setWaResult] = useState<{ url: string; message: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const resultRef = useRef<HTMLDivElement | null>(null);

  // Mandatory legal consent state persisted per session (3 active checkboxes)
  const [consent, setConsent] = useState<BookingConsentState>(() => loadSessionConsent());
  const [openLegalDoc, setOpenLegalDoc] = useState<LegalDocKind | null>(null);
  const allConsented = hasFullConsent(consent);

  const handleToggleTerms = (checked: boolean) => {
    setConsent((prev) => {
      const next: BookingConsentState = {
        ...prev,
        termsAccepted: checked,
        termsAcceptedAt: checked ? new Date().toISOString() : null,
      };
      saveSessionConsent(next);
      return next;
    });
    if (checked) setFormError(null);
  };

  const handleToggleMou = (checked: boolean) => {
    setConsent((prev) => {
      const next: BookingConsentState = {
        ...prev,
        mouAccepted: checked,
        mouAcceptedAt: checked ? new Date().toISOString() : null,
      };
      saveSessionConsent(next);
      return next;
    });
    if (checked) setFormError(null);
  };

  const handleToggleFuelTerms = (checked: boolean) => {
    setConsent((prev) => {
      const next: BookingConsentState = {
        ...prev,
        fuelTermsAccepted: checked,
        fuelTermsAcceptedAt: checked ? new Date().toISOString() : null,
      };
      saveSessionConsent(next);
      return next;
    });
    if (checked) setFormError(null);
  };

  useEffect(() => {
    return () => {
      if (optionalPhoto?.previewUrl) URL.revokeObjectURL(optionalPhoto.previewUrl);
    };
  }, [optionalPhoto]);

  const bookableVehicles = getBookableVehicles(vehicles);
  const activeVehicle =
    bookableVehicles.find((v) => v.slug === selectedVehicleSlug) || bookableVehicles[0];
  const maxPassengers = activeVehicle.specs.passengersMax ?? 14;

  // Keep passenger count valid when switching vehicles
  useEffect(() => {
    if (passengerCount > maxPassengers) {
      setPassengerCount(maxPassengers);
    }
  }, [maxPassengers, passengerCount]);

  const isAirport = serviceType === 'airport_transfer';

  const { effectivePickupArea, effectiveDropoffArea } = resolveEffectiveAreas({
    serviceType,
    pickupArea,
    dropoffArea,
    airportId,
    airportDirection,
    airportCityArea,
  });

  const costSummary = calculateBookingCostSummary({
    serviceType,
    priceMode: activeVehicle.pricing.priceMode,
    dailyRate: activeVehicle.pricing.dailyRate,
    durationDays,
    pickupArea: effectivePickupArea,
    dropoffArea: effectiveDropoffArea,
    locale,
  });

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (optionalPhoto?.previewUrl) URL.revokeObjectURL(optionalPhoto.previewUrl);
    setOptionalPhoto({ name: file.name, previewUrl: URL.createObjectURL(file) });
  };

  const clearPhoto = () => {
    if (optionalPhoto?.previewUrl) URL.revokeObjectURL(optionalPhoto.previewUrl);
    setOptionalPhoto(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUseCurrentGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setOptionalPin({ lat: pos.coords.latitude, lng: pos.coords.longitude });
    });
  };

  const allStopsForBooking = [
    ...additionalStops.map((s) => s.trim()).filter(Boolean),
    ...(newStopInput.trim() ? [newStopInput.trim()] : []),
  ];

  const effDaysForEst = isAirport ? 1 : Math.max(1, Number(durationDays) || 1);
  const effectiveTripDirection: TripDirection = isAirport
    ? airportDirection === 'round_trip'
      ? 'round_trip'
      : 'one_way'
    : tripDirection;

  const estBreakdown = calculatePricelistEstimate({
    dailyRate: activeVehicle.pricing.dailyRate,
    priceMode: isAirport ? 'call_me' : activeVehicle.pricing.priceMode,
    rentalDays: effDaysForEst,
    driverDays: effDaysForEst,
    pickupLocation: addressLandmark,
    destination: tourDestination || costSummary.locationFeeInfo.dropoffLabel,
    additionalStops: allStopsForBooking,
    tripDirection: effectiveTripDirection,
    locale,
  });

  const handleAddStop = () => {
    const trimmed = newStopInput.trim();
    if (!trimmed) return;
    setAdditionalStops((prev) => [...prev, trimmed]);
    setNewStopInput('');
  };

  const handleRemoveStop = (index: number) => {
    setAdditionalStops((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!allConsented) {
      setFormError(
        locale === 'id'
          ? 'Mohon centang ketiga persetujuan (Syarat & Ketentuan, MOU Pemesanan, dan ketentuan biaya BBM/tol/parkir terpisah) sebelum melanjutkan booking via WhatsApp.'
          : 'Please check all three agreement boxes (Terms & Conditions, Booking MOU, and separate fuel/tolls/parking notice) before continuing via WhatsApp.',
      );
      return;
    }

    if (!isValidFutureRentalDate(rentalDate)) {
      setFormError(dict.validationDate);
      return;
    }
    if (isAirport && airportDirection === 'round_trip' && returnDate < rentalDate) {
      setFormError(dict.validationReturnDate);
      return;
    }
    if (!addressLandmark.trim()) {
      setFormError(dict.validationAddress);
      return;
    }
    if (!customerName.trim()) {
      setFormError(dict.validationName);
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 8) {
      setFormError(dict.validationPhone);
      return;
    }

    const payload = {
      locale,
      whatsappNumber: SITE_CONFIG.whatsappNumber,
      serviceType,
      tripDirection: effectiveTripDirection,
      airportDirection: isAirport ? airportDirection : undefined,
      airportId: isAirport ? airportId : undefined,
      flightNumber: isAirport ? flightNumber.trim() : undefined,
      luggageCount: isAirport ? Math.max(0, Number(luggageCount) || 0) : undefined,
      returnDate: isAirport && airportDirection === 'round_trip' ? returnDate : undefined,
      returnTime: isAirport && airportDirection === 'round_trip' ? returnTime : undefined,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      vehicleName: activeVehicle.name,
      rentalDate,
      pickupTime,
      durationDays: effDaysForEst,
      driverDays: effDaysForEst,
      passengerCount: Math.max(1, Number(passengerCount) || 1),
      destination: tourDestination.trim() || undefined,
      additionalDestinations: allStopsForBooking,
      pickupArea: effectivePickupArea,
      pickupAddress: addressLandmark.trim(),
      pickupLat: optionalPin ? optionalPin.lat : null,
      pickupLng: optionalPin ? optionalPin.lng : null,
      pickupPhotoName: optionalPhoto?.name,
      dropoffArea: effectiveDropoffArea,
      dropoffAddress: undefined,
      priceMode: activeVehicle.pricing.priceMode,
      dailyRate: activeVehicle.pricing.dailyRate,
      notes: notes.trim(),
      consentMeta: {
        bookingRefId: consent.bookingRefId,
        termsVersion: consent.termsVersion,
        mouVersion: consent.mouVersion,
      },
    };

    const message = buildWhatsAppDirectBookingMessage(payload);
    const url = buildWhatsAppDirectBookingUrl(payload);
    setWaResult({ url, message });
    setCopied(false);

    // Open wa.me safely via anchor click (avoids window.open)
    try {
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } catch {
      // Fallback: user clicks the prominent link in the result card below
    }

    requestAnimationFrame(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const handleCopyMessage = async () => {
    if (!waResult) return;
    try {
      await navigator.clipboard.writeText(waResult.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handleReset = () => {
    setServiceType('daily_rental');
    setRentalDate(getTomorrowIso());
    setPickupTime('08:00');
    setDurationDays(1);
    setPassengerCount(4);
    setTourDestination('');
    setAdditionalStops([]);
    setNewStopInput('');
    setTripDirection('round_trip');
    setPickupArea('malang_kota');
    setDropoffArea('malang_kota');
    setAddressLandmark('');
    setAirportDirection('pickup');
    setAirportId('airport_mlg');
    setAirportCityArea('malang_kota');
    setFlightNumber('');
    setLuggageCount(2);
    setReturnDate(getTomorrowIso());
    setReturnTime('14:00');
    setOptionalPin(null);
    clearPhoto();
    setShowOptionalExtras(false);
    setCustomerName('');
    setCustomerPhone('');
    setNotes('');
    setFormError(null);
    setWaResult(null);
    setConsent(clearSessionConsent());
  };

  const inputCls =
    'w-full px-4 py-3 bg-white border border-[#C9D0D5] text-[15px] text-[#15191D] placeholder:text-[#A5B2BB] focus:outline-none focus:border-[#15191D] transition-colors';
  const labelCls = 'block text-[11px] font-semibold tracking-[0.12em] uppercase text-[#303840] mb-1.5';
  const sectionHeaderCls =
    'font-display text-[21px] sm:text-[23px] font-medium text-[#15191D] pb-3 border-b border-[#C9D0D5] w-full';

  const serviceOptions: Array<{
    id: TripServiceType;
    title: string;
    desc: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'daily_rental',
      title: dict.serviceDailyTitle,
      desc: dict.serviceDailyDesc,
      icon: <Car className="w-5 h-5" />,
    },
    {
      id: 'airport_transfer',
      title: dict.serviceAirportTitle,
      desc: dict.serviceAirportDesc,
      icon: <Plane className="w-5 h-5" />,
    },
    {
      id: 'tour_trip',
      title: dict.serviceTourTitle,
      desc: dict.serviceTourDesc,
      icon: <Compass className="w-5 h-5" />,
    },
  ];

  const addressLabel = isAirport
    ? airportDirection === 'pickup'
      ? dict.fieldHotelAddressPickup
      : airportDirection === 'dropoff'
        ? dict.fieldHotelAddressDropoff
        : dict.fieldHotelAddressRound
    : dict.fieldAddressLandmark;

  return (
    <section
      id="booking"
      className="bg-white py-20 lg:py-28 pb-28 lg:pb-28 border-b border-[#C9D0D5]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
        {/* Clean Editorial Header */}
        <div className="max-w-3xl pb-10 border-b border-[#C9D0D5]">
          <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#303840] mb-3">
            {dict.kicker}
          </p>
          <h2 className="font-display text-[clamp(1.9rem,3.4vw,3rem)] font-light leading-[1.1] text-[#15191D] text-balance">
            {dict.title}
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-[#303840]/85">
            {dict.subtitle}
          </p>
          <p className="mt-4 text-[13px] font-medium text-[#15191D] bg-[#F4F6F7] px-4 py-3 border border-[#C9D0D5]">
            {dict.driverNotice}
          </p>
        </div>

        <form
          id="sahabat-booking-form"
          onSubmit={handleSubmit}
          className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
          noValidate
        >
          {/* Left Column: Strictly 4 Simple Sections */}
          <div className="lg:col-span-8 space-y-12">
            {/* 01. JENIS PERJALANAN */}
            <fieldset className="space-y-5">
              <legend className={sectionHeaderCls}>{dict.section1Service}</legend>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {serviceOptions.map((opt) => {
                  const selected = serviceType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-service-type={opt.id}
                      aria-pressed={selected}
                      onClick={() => {
                        setServiceType(opt.id);
                        setFormError(null);
                      }}
                      className={`text-left p-5 border transition-all cursor-pointer flex flex-col gap-2.5 min-h-[120px] ${
                        selected
                          ? 'bg-[#15191D] text-white border-[#15191D]'
                          : 'bg-[#F4F6F7] text-[#15191D] border-[#C9D0D5] hover:border-[#15191D]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className={selected ? 'text-white' : 'text-[#303840]'}>
                          {opt.icon}
                        </span>
                        {selected && <Check className="w-4 h-4 text-[#C9D0D5]" />}
                      </div>
                      <span className="font-display text-[17px] font-medium leading-snug">
                        {opt.title}
                      </span>
                      <span
                        className={`text-[12px] leading-relaxed ${
                          selected ? 'text-[#C9D0D5]' : 'text-[#303840]/80'
                        }`}
                      >
                        {opt.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* 02. PILIH KENDARAAN (Available 5 units only) */}
            <fieldset className="space-y-5">
              <legend className={sectionHeaderCls}>{dict.section2Vehicle}</legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {bookableVehicles.map((v) => {
                  const selected = activeVehicle.slug === v.slug;
                  const rateLabel = isAirport
                    ? dict.airportRateNotice
                    : formatVehicleRateLabel(v.pricing, locale, v.status);
                  return (
                    <button
                      key={v.slug}
                      type="button"
                      data-vehicle-option={v.slug}
                      aria-pressed={selected}
                      onClick={() => onVehicleSlugChange(v.slug)}
                      className={`p-3.5 border text-left transition-all cursor-pointer flex items-center gap-4 ${
                        selected
                          ? 'bg-[#15191D] text-white border-[#15191D]'
                          : 'bg-white text-[#15191D] border-[#C9D0D5] hover:border-[#15191D]'
                      }`}
                    >
                      <div
                        className={`protected-media w-24 aspect-[16/9] rounded-sm shrink-0 flex items-center justify-center overflow-hidden ${
                          v.photoStyle === 'editorial'
                            ? 'bg-[#15191D]'
                            : v.photoStyle === 'studio'
                              ? 'bg-[#C1C9CF]'
                              : selected
                                ? 'bg-[#303840] p-1.5'
                                : 'bg-[#F4F6F7] p-1.5'
                        }`}
                      >
                        <VehiclePicture
                          src={v.sideImage}
                          alt={v.sideImageAlt[locale]}
                          width={v.sideImageWidth}
                          height={v.sideImageHeight}
                          loading="lazy"
                          className={
                            v.photoStyle === 'editorial'
                              ? `w-full h-full object-cover ${v.photoObjectPosition || 'object-center'}`
                              : 'w-full h-full object-contain object-center'
                          }
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-display text-[16px] font-medium truncate">
                            {v.name}
                          </span>
                          {selected && <Check className="w-4 h-4 shrink-0 text-[#C9D0D5] mt-0.5" />}
                        </div>
                        <p
                          className={`text-[12px] mt-0.5 ${
                            selected ? 'text-[#C9D0D5]' : 'text-[#303840]/80'
                          }`}
                        >
                          {v.specsVerified
                            ? `${v.specs.passengers} ${passengersUnit} · ${v.specs.transmission[locale]}`
                            : `${v.categoryLabel[locale]} · ${locale === 'id' ? 'Wajib dengan driver' : 'Driver required'}`}
                        </p>
                        <p
                          className={`text-[12px] font-semibold mt-1.5 font-mono-num ${
                            selected ? 'text-white' : 'text-[#15191D]'
                          }`}
                        >
                          {rateLabel}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="text-[12px] text-[#303840]/80">{dict.comingSoonNote}</p>
            </fieldset>

            {/* 03. JADWAL & LOKASI (Conditional Fields!) */}
            <fieldset className="space-y-6 bg-[#F4F6F7] p-5 sm:p-7 border border-[#C9D0D5]">
              <legend className="font-display text-[21px] sm:text-[23px] font-medium text-[#15191D] pb-1">
                {dict.section3Schedule}
              </legend>

              {isAirport ? (
                /* --- AIRPORT TRANSFER CONDITIONAL FIELDS --- */
                <div className="space-y-5">
                  <div>
                    <p className={labelCls}>{dict.airportDirectionLabel}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {(
                        [
                          { id: 'pickup', label: dict.airportDirPickup },
                          { id: 'dropoff', label: dict.airportDirDropoff },
                          { id: 'round_trip', label: dict.airportDirRoundTrip },
                        ] as const
                      ).map((dir) => {
                        const active = airportDirection === dir.id;
                        return (
                          <button
                            key={dir.id}
                            type="button"
                            data-airport-dir={dir.id}
                            aria-pressed={active}
                            onClick={() => setAirportDirection(dir.id)}
                            className={`py-3 px-4 border text-[13px] font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#303840] text-white border-[#303840]'
                                : 'bg-white text-[#15191D] border-[#C9D0D5] hover:border-[#15191D]'
                            }`}
                          >
                            {dir.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="bk-airport" className={labelCls}>
                        {dict.airportSelectLabel} *
                      </label>
                      <select
                        id="bk-airport"
                        value={airportId}
                        onChange={(e) => setAirportId(e.target.value as AirportId)}
                        className={inputCls}
                      >
                        <option value="airport_mlg">{dict.airportMlg}</option>
                        <option value="airport_sub">{dict.airportSub}</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="bk-flight" className={labelCls}>
                        {dict.fieldFlightNumber}
                      </label>
                      <input
                        id="bk-flight"
                        type="text"
                        value={flightNumber}
                        onChange={(e) => setFlightNumber(e.target.value)}
                        placeholder={dict.placeholderFlightNumber}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label htmlFor="bk-date" className={labelCls}>
                        {airportDirection === 'dropoff' ? dict.fieldDate : dict.fieldArrivalDate} *
                      </label>
                      <input
                        id="bk-date"
                        type="date"
                        required
                        min={getTomorrowIso()}
                        value={rentalDate}
                        onChange={(e) => setRentalDate(e.target.value)}
                        className={`${inputCls} font-mono-num`}
                      />
                    </div>
                    <div>
                      <label htmlFor="bk-time" className={labelCls}>
                        {airportDirection === 'dropoff' ? dict.fieldTime : dict.fieldArrivalTime} *
                      </label>
                      <input
                        id="bk-time"
                        type="time"
                        required
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className={`${inputCls} font-mono-num`}
                      />
                    </div>
                    <div>
                      <label htmlFor="bk-passengers" className={labelCls}>
                        {dict.fieldPassengers} *
                      </label>
                      <input
                        id="bk-passengers"
                        type="number"
                        min={1}
                        max={maxPassengers}
                        value={passengerCount}
                        onChange={(e) =>
                          setPassengerCount(
                            Math.max(1, Math.min(maxPassengers, Number(e.target.value) || 1)),
                          )
                        }
                        className={`${inputCls} font-mono-num`}
                      />
                    </div>
                    <div>
                      <label htmlFor="bk-luggage" className={labelCls}>
                        {dict.fieldLuggage}
                      </label>
                      <input
                        id="bk-luggage"
                        type="number"
                        min={0}
                        max={20}
                        value={luggageCount}
                        onChange={(e) => setLuggageCount(Math.max(0, Number(e.target.value) || 0))}
                        className={`${inputCls} font-mono-num`}
                      />
                    </div>
                  </div>

                  {airportDirection === 'round_trip' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#C9D0D5]">
                      <div>
                        <label htmlFor="bk-return-date" className={labelCls}>
                          {dict.fieldReturnDate} *
                        </label>
                        <input
                          id="bk-return-date"
                          type="date"
                          min={rentalDate || getTomorrowIso()}
                          value={returnDate}
                          onChange={(e) => setReturnDate(e.target.value)}
                          className={`${inputCls} font-mono-num`}
                        />
                      </div>
                      <div>
                        <label htmlFor="bk-return-time" className={labelCls}>
                          {dict.fieldReturnTime} *
                        </label>
                        <input
                          id="bk-return-time"
                          type="time"
                          value={returnTime}
                          onChange={(e) => setReturnTime(e.target.value)}
                          className={`${inputCls} font-mono-num`}
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-1">
                      <label htmlFor="bk-airport-zone" className={labelCls}>
                        {dict.fieldCityZone} *
                      </label>
                      <select
                        id="bk-airport-zone"
                        value={airportCityArea}
                        onChange={(e) => setAirportCityArea(e.target.value as PickupDropoffArea)}
                        className={inputCls}
                      >
                        <option value="malang_kota">{dict.areaMalangKota}</option>
                        <option value="kota_batu">
                          {airportDirection === 'round_trip'
                            ? locale === 'en'
                              ? 'Kota Batu (+Rp 500,000 Round-Trip)'
                              : 'Kota Batu (+Rp 500.000 PP)'
                            : dict.areaKotaBatu}
                        </option>
                        <option value="outside">{dict.areaOutside}</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="bk-address" className={labelCls}>
                        {addressLabel} *
                      </label>
                      <input
                        id="bk-address"
                        type="text"
                        required
                        value={addressLandmark}
                        onChange={(e) => setAddressLandmark(e.target.value)}
                        placeholder={dict.placeholderAddressLandmark}
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                /* --- DAILY RENTAL & PRIVATE TOUR CONDITIONAL FIELDS --- */
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label htmlFor="bk-date" className={labelCls}>
                        {dict.fieldDate} *
                      </label>
                      <input
                        id="bk-date"
                        type="date"
                        required
                        min={getTomorrowIso()}
                        value={rentalDate}
                        onChange={(e) => setRentalDate(e.target.value)}
                        className={`${inputCls} font-mono-num`}
                      />
                    </div>
                    <div>
                      <label htmlFor="bk-time" className={labelCls}>
                        {dict.fieldTime} *
                      </label>
                      <input
                        id="bk-time"
                        type="time"
                        required
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className={`${inputCls} font-mono-num`}
                      />
                    </div>
                    <div>
                      <label htmlFor="bk-duration" className={labelCls}>
                        {dict.fieldDuration} *
                      </label>
                      <input
                        id="bk-duration"
                        type="number"
                        min={1}
                        max={30}
                        value={durationDays}
                        onChange={(e) => setDurationDays(Math.max(1, Number(e.target.value) || 1))}
                        className={`${inputCls} font-mono-num`}
                      />
                    </div>
                    <div>
                      <label htmlFor="bk-passengers" className={labelCls}>
                        {dict.fieldPassengers} *
                      </label>
                      <input
                        id="bk-passengers"
                        type="number"
                        min={1}
                        max={maxPassengers}
                        value={passengerCount}
                        onChange={(e) =>
                          setPassengerCount(
                            Math.max(1, Math.min(maxPassengers, Number(e.target.value) || 1)),
                          )
                        }
                        className={`${inputCls} font-mono-num`}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="bk-tour-dest" className={labelCls}>
                      {locale === 'id' ? 'Tujuan Utama Perjalanan (Opsional)' : 'Main Destination (Optional)'}
                    </label>
                    <input
                      id="bk-tour-dest"
                      type="text"
                      value={tourDestination}
                      onChange={(e) => setTourDestination(e.target.value)}
                      placeholder={dict.placeholderTourDestination}
                      className={inputCls}
                    />
                  </div>

                  {/* Additional stops & Trip Direction */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="bk-extra-stop" className={labelCls}>
                        {locale === 'id' ? 'Tujuan Tambahan (Opsional)' : 'Additional Stops (Optional)'}
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="bk-extra-stop"
                          type="text"
                          value={newStopInput}
                          onChange={(e) => setNewStopInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddStop();
                            }
                          }}
                          placeholder={locale === 'id' ? 'Contoh: Coban Rondo / Jatim Park' : 'e.g., Coban Rondo'}
                          className={inputCls}
                        />
                        <button
                          type="button"
                          onClick={handleAddStop}
                          data-booking-add-stop="true"
                          className="px-4 bg-[#15191D] hover:bg-[#303840] text-white text-[11px] font-semibold tracking-[0.1em] uppercase cursor-pointer shrink-0 transition-colors"
                        >
                          {locale === 'id' ? '+ Tambah' : '+ Add'}
                        </button>
                      </div>
                      {additionalStops.length > 0 && (
                        <ul className="mt-2 space-y-1">
                          {additionalStops.map((stop, idx) => (
                            <li
                              key={`${stop}-${idx}`}
                              className="flex items-center justify-between gap-2 bg-white border border-[#C9D0D5] px-3 py-1.5 text-[12px] text-[#15191D]"
                            >
                              <span className="truncate">
                                {idx + 1}. {stop}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveStop(idx)}
                                className="text-[#303840] hover:text-[#15191D] cursor-pointer"
                                aria-label={locale === 'id' ? 'Hapus tujuan tambahan' : 'Remove stop'}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div>
                      <p className={labelCls}>
                        {locale === 'id' ? 'Pilihan Perjalanan' : 'Trip Direction'}
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {(['one_way', 'round_trip'] as const).map((dir) => {
                          const active = tripDirection === dir;
                          return (
                            <button
                              key={dir}
                              type="button"
                              data-booking-direction={dir}
                              aria-pressed={active}
                              onClick={() => setTripDirection(dir)}
                              className={`py-3 px-3 border text-[12px] font-semibold transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#303840] text-white border-[#303840]'
                                  : 'bg-white text-[#15191D] border-[#C9D0D5] hover:border-[#15191D]'
                              }`}
                            >
                              {getTripDirectionLabel(dir, locale)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="bk-pickup-area" className={labelCls}>
                        {dict.fieldPickupLocation} *
                      </label>
                      <select
                        id="bk-pickup-area"
                        value={pickupArea}
                        onChange={(e) => setPickupArea(e.target.value as PickupDropoffArea)}
                        className={inputCls}
                      >
                        <option value="malang_kota">{dict.areaMalangKota}</option>
                        <option value="kota_batu">{dict.areaKotaBatu}</option>
                        <option value="airport_mlg">{dict.areaAirportMlg}</option>
                        <option value="airport_sub">{dict.areaAirportSub}</option>
                        <option value="outside">{dict.areaOutside}</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="bk-dropoff-area" className={labelCls}>
                        {dict.fieldDropoffLocation} *
                      </label>
                      <select
                        id="bk-dropoff-area"
                        value={dropoffArea}
                        onChange={(e) => setDropoffArea(e.target.value as PickupDropoffArea)}
                        className={inputCls}
                      >
                        <option value="malang_kota">{dict.areaMalangKota}</option>
                        <option value="kota_batu">{dict.areaKotaBatu}</option>
                        <option value="airport_mlg">{dict.areaAirportMlg}</option>
                        <option value="airport_sub">{dict.areaAirportSub}</option>
                        <option value="outside">{dict.areaOutside}</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="bk-address" className={labelCls}>
                      {addressLabel} *
                    </label>
                    <input
                      id="bk-address"
                      type="text"
                      required
                      value={addressLandmark}
                      onChange={(e) => setAddressLandmark(e.target.value)}
                      placeholder={dict.placeholderAddressLandmark}
                      className={inputCls}
                    />
                  </div>
                </div>
              )}

              {/* Optional Map Pin & Photo Attachment (Collapsed by default, NEVER required) */}
              <div className="pt-3 border-t border-[#C9D0D5]">
                <button
                  type="button"
                  onClick={() => setShowOptionalExtras((prev) => !prev)}
                  className="w-full flex items-center justify-between text-left text-[13px] font-medium text-[#303840] hover:text-[#15191D] cursor-pointer py-1"
                >
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#303840]" />
                    <span>{dict.optionalExtrasToggle}</span>
                  </span>
                  {showOptionalExtras ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>

                {showOptionalExtras && (
                  <div className="mt-4 pt-4 border-t border-[#C9D0D5]/70 space-y-4">
                    <p className="text-[12px] text-[#303840]/80">{dict.optionalExtrasHint}</p>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setMapModalOpen(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#15191D] hover:bg-[#303840] text-white text-[12px] font-semibold cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{dict.pickOnMap}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleUseCurrentGps}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-white border border-[#C9D0D5] hover:border-[#15191D] text-[#15191D] text-[12px] font-semibold cursor-pointer"
                      >
                        <Crosshair className="w-3.5 h-3.5" />
                        <span>{dict.useMyLocation}</span>
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePhotoChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-white border border-[#C9D0D5] hover:border-[#15191D] text-[#15191D] text-[12px] font-semibold cursor-pointer"
                      >
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>{dict.choosePhoto}</span>
                      </button>
                    </div>

                    {optionalPin && (
                      <div className="flex items-center justify-between gap-3 bg-white px-3.5 py-2.5 border border-[#C9D0D5] text-[12px]">
                        <span className="font-mono-num text-[#15191D]">
                          {dict.pinSelectedPrefix} {optionalPin.lat.toFixed(5)},{' '}
                          {optionalPin.lng.toFixed(5)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setOptionalPin(null)}
                          className="text-[#303840] hover:text-[#15191D] font-semibold cursor-pointer"
                        >
                          {dict.clearPin}
                        </button>
                      </div>
                    )}

                    {optionalPhoto && (
                      <div className="flex items-center gap-3 bg-white p-2.5 border border-[#C9D0D5]">
                        <img
                          src={optionalPhoto.previewUrl}
                          alt={optionalPhoto.name}
                          draggable={false}
                          className="w-12 h-12 object-cover border border-[#C9D0D5]"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-[12px] text-[#15191D] font-medium truncate">
                            {dict.photoSelectedPrefix} {optionalPhoto.name}
                          </p>
                          <p className="text-[11px] text-[#303840]/80">{dict.photoHelper}</p>
                        </div>
                        <button
                          type="button"
                          onClick={clearPhoto}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] text-[#303840] hover:text-[#15191D] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{dict.removePhoto}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </fieldset>

            {/* 04. INFORMASI PEMESAN (Only Name, WhatsApp, optional Notes) */}
            <fieldset className="space-y-5">
              <legend className={sectionHeaderCls}>{dict.section4Customer}</legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bk-name" className={labelCls}>
                    {dict.fieldName} *
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={dict.placeholderName}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="bk-phone" className={labelCls}>
                    {dict.fieldWhatsapp} *
                  </label>
                  <input
                    id="bk-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder={dict.placeholderWhatsapp}
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="bk-notes" className={labelCls}>
                  {dict.fieldNotes}
                </label>
                <textarea
                  id="bk-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={dict.placeholderNotes}
                  className={inputCls}
                />
              </div>
            </fieldset>
          </div>

          {/* Right Sticky Summary & Big Book Now Button */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
            <div className="bg-[#15191D] text-white p-6 sm:p-7">
              <div
                className={`protected-media aspect-[16/9] rounded-sm overflow-hidden flex items-center justify-center mb-5 ${
                  activeVehicle.photoStyle === 'editorial'
                    ? 'bg-[#15191D]'
                    : activeVehicle.photoStyle === 'studio'
                      ? 'bg-[#C1C9CF]'
                      : 'bg-[#303840]/60 p-4'
                }`}
              >
                <VehiclePicture
                  src={activeVehicle.sideImage}
                  alt={activeVehicle.sideImageAlt[locale]}
                  width={activeVehicle.sideImageWidth}
                  height={activeVehicle.sideImageHeight}
                  loading="lazy"
                  className={
                    activeVehicle.photoStyle === 'editorial'
                      ? `w-full h-full object-cover ${activeVehicle.photoObjectPosition || 'object-center'}`
                      : 'w-full h-full object-contain object-center'
                  }
                />
              </div>

              <h3 className="font-display text-[22px] font-light text-white pb-3 border-b border-white/15">
                {dict.summaryTitle}
              </h3>

              <dl className="mt-4 space-y-3 text-[13px]">
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-[#A5B2BB]">{dict.summaryService}</dt>
                  <dd className="text-white font-medium text-right">
                    {getServiceTypeLabel(serviceType, locale)}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-[#A5B2BB]">{dict.summaryVehicle}</dt>
                  <dd className="text-white font-medium text-right">{activeVehicle.name}</dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-[#A5B2BB]">
                    {isAirport
                      ? dict.summaryBaseRate
                      : `${dict.summaryBaseRate} (${durationDays} ${dict.durationDaysUnit})`}
                  </dt>
                  <dd className="font-mono-num text-white text-right">{costSummary.baseLabel}</dd>
                </div>

                {isAirport ? (
                  costSummary.locationFeeInfo.totalFee > 0 && (
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-[#A5B2BB]">{dict.summaryBatuFee}</dt>
                      <dd className="font-mono-num text-white text-right">
                        {costSummary.locationFeeInfo.totalFee === 500000
                          ? 'Rp 500.000'
                          : 'Rp 250.000'}
                      </dd>
                    </div>
                  )
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-[#A5B2BB]">
                        {dict.summaryPickupFee} ({costSummary.locationFeeInfo.pickupLabel})
                      </dt>
                      <dd className="font-mono-num text-white text-right">
                        {costSummary.pickupFeeLabel}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-[#A5B2BB]">
                        {dict.summaryDropoffFee} ({costSummary.locationFeeInfo.dropoffLabel})
                      </dt>
                      <dd className="font-mono-num text-white text-right">
                        {costSummary.dropoffFeeLabel}
                      </dd>
                    </div>
                  </>
                )}

                {!isAirport && (
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-[#A5B2BB]">
                      {locale === 'id' ? `Driver (${effDaysForEst} hari)` : `Driver (${effDaysForEst} day(s))`}
                    </dt>
                    <dd className="font-mono-num text-white text-right">
                      {formatCompactRupiah(DRIVER_FEE_PER_DAY * effDaysForEst, locale)}
                    </dd>
                  </div>
                )}
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-[#A5B2BB]">
                    {locale === 'id' ? 'Biaya BBM' : 'Fuel (BBM)'}
                  </dt>
                  <dd className="text-[#F4D9A0] font-medium text-right">
                    {estBreakdown.fuelStatusLabel}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-[#A5B2BB]">
                    {locale === 'id' ? 'Biaya Tol & Parkir' : 'Tolls & Parking'}
                  </dt>
                  <dd className="text-[#C9D0D5] text-right">
                    {estBreakdown.tollStatusLabel}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-[#A5B2BB]">
                    {locale === 'id' ? 'Jasa Booking' : 'Booking Fee'}
                  </dt>
                  <dd className="font-mono-num text-white text-right">
                    {locale === 'id' ? 'Mulai ' : 'From '}
                    {formatCompactRupiah(BOOKING_SERVICE_FEE, locale)}
                  </dd>
                </div>

                <div className="pt-4 border-t border-white/15 space-y-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-[12px] tracking-[0.12em] uppercase text-[#C9D0D5]">
                      {dict.summaryTotal}
                    </dt>
                    <dd className="font-mono-num text-[16px] sm:text-[18px] font-semibold text-white text-right">
                      {costSummary.totalLabel}
                    </dd>
                  </div>
                  <p className="text-[11px] text-[#F4D9A0] text-right">
                    {estBreakdown.totalStatusLabel}
                  </p>
                </div>
              </dl>

              {isAirport ? (
                <div className="mt-4 p-3 bg-[#303840] border border-[#A5B2BB]/40 text-[12px] text-white flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#C9D0D5]" />
                  <span>{dict.summaryAirportNote}</span>
                </div>
              ) : (
                costSummary.locationFeeInfo.requiresConfirmation && (
                  <div className="mt-4 p-3 bg-[#303840] border border-[#A5B2BB]/40 text-[12px] text-white flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#C9D0D5]" />
                    <span>{dict.summaryOutsideNotice}</span>
                  </div>
                )
              )}

              <p className="mt-4 text-[11px] leading-relaxed text-[#A5B2BB]">
                {dict.summaryFinalConfirm}
              </p>

              {formError && (
                <div
                  role="alert"
                  className="mt-4 p-3 bg-[#5A1D1D] text-white text-[12px] flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <BookingConsentGate
                locale={locale}
                consent={consent}
                idPrefix="booking"
                onToggleTerms={handleToggleTerms}
                onToggleMou={handleToggleMou}
                onToggleFuelTerms={handleToggleFuelTerms}
                onOpenDoc={setOpenLegalDoc}
              />

              <PriceDisclaimer locale={locale} variant="compact" />

              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="submit"
                  disabled={!allConsented}
                  aria-disabled={!allConsented}
                  data-booking-submit="whatsapp"
                  className={`w-full inline-flex items-center justify-center gap-2.5 py-4 px-5 text-[13px] font-bold tracking-[0.1em] uppercase transition-colors ${
                    allConsented
                      ? 'bg-white hover:bg-[#DFE4E8] text-[#15191D] cursor-pointer'
                      : 'bg-[#303840] text-[#A5B2BB] border border-white/15 cursor-not-allowed'
                  }`}
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>
                    {locale === 'id'
                      ? 'Lanjutkan Booking via WhatsApp'
                      : 'Continue Booking via WhatsApp'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 border border-white/25 hover:border-white text-[#C9D0D5] hover:text-white text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{dict.resetForm}</span>
                </button>
                <a
                  href={buildAppRoute(locale, 'estimator')}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-white/10 hover:bg-white/20 border border-white/20 text-white text-[11px] font-semibold tracking-[0.08em] uppercase transition-colors"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>
                    {locale === 'id'
                      ? 'Simulasi BBM & Tarif Tol Rute'
                      : 'Estimate Route Fuel & Tolls'}
                  </span>
                </a>
              </div>
            </div>

            {/* Ready-to-Send WhatsApp Message Preview */}
            {waResult && (
              <div
                ref={resultRef}
                aria-live="polite"
                className="bg-[#F4F6F7] border border-[#15191D] p-5 space-y-4"
              >
                <h4 className="font-display text-[19px] font-medium text-[#15191D]">
                  {dict.resultTitle}
                </h4>

                <div className="bg-white border border-[#C9D0D5] p-3.5 max-h-60 overflow-y-auto">
                  <pre className="whitespace-pre-wrap font-sans text-[12px] leading-relaxed text-[#303840]">
                    {waResult.message}
                  </pre>
                </div>

                <div className="bg-[#303840] text-white p-3.5 text-[12px] leading-relaxed space-y-1.5">
                  <p>{dict.resultPendingNotice}</p>
                  {optionalPhoto && (
                    <p className="text-[#C9D0D5]">
                      {dict.resultPhotoReminder} <strong>{optionalPhoto.name}</strong>
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <a
                    href={waResult.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 bg-[#15191D] hover:bg-[#303840] text-white text-[12px] font-semibold tracking-[0.1em] uppercase transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{dict.resultOpenWhatsapp}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-white border border-[#303840]/35 hover:border-[#15191D] text-[#15191D] text-[11px] font-semibold tracking-[0.1em] uppercase cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? dict.resultCopied : dict.resultCopyMessage}</span>
                  </button>
                </div>
              </div>
            )}
          </aside>
        </form>
      </div>

      {/* Optional OpenStreetMap Leaflet Picker */}
      <LocationPickerModal
        isOpen={mapModalOpen}
        target="pickup"
        locale={locale}
        initialLat={optionalPin?.lat ?? -7.9773}
        initialLng={optionalPin?.lng ?? 112.6368}
        onClose={() => setMapModalOpen(false)}
        onConfirm={({ lat, lng, addressHint }) => {
          setOptionalPin({ lat, lng });
          if (addressHint && !addressLandmark.trim()) {
            setAddressLandmark(addressHint);
          }
          setMapModalOpen(false);
        }}
      />

      {/* Terms & MOU Reader Modal (Preserves Booking Form State) */}
      <LegalDocumentModal
        docKind={openLegalDoc}
        locale={locale}
        onClose={() => setOpenLegalDoc(null)}
        mouSummary={(() => {
          const pending =
            locale === 'id' ? 'Menunggu Konfirmasi' : 'Awaiting Confirmation';
          const pickupFull = addressLandmark.trim()
            ? `${costSummary.locationFeeInfo.pickupLabel} — ${addressLandmark.trim()}`
            : costSummary.locationFeeInfo.pickupLabel;
          const destFull = tourDestination.trim() || costSummary.locationFeeInfo.dropoffLabel;
          const routeNodes = [pickupFull, destFull, ...allStopsForBooking].join(' → ');
          return {
            bookingRefId: consent.bookingRefId,
            customerName: customerName.trim() || undefined,
            customerPhone: customerPhone.trim() || undefined,
            vehicleName: activeVehicle.name,
            orderDate: new Date().toISOString().slice(0, 10),
            usageDate: rentalDate,
            pickupLocation: pickupFull,
            destination: destFull,
            travelRoute: `${getTripDirectionLabel(effectiveTripDirection, locale)} · ${routeNodes}`,
            rentalCostLabel:
              estBreakdown.isCallMe || isAirport
                ? pending
                : `${formatCompactRupiah(estBreakdown.rentalSubtotal, locale)} (${effDaysForEst} ${locale === 'id' ? 'hari' : 'day(s)'})`,
            driverCostLabel: isAirport
              ? pending
              : `${formatCompactRupiah(estBreakdown.driverSubtotal, locale)} (${effDaysForEst} ${locale === 'id' ? 'hari' : 'day(s)'})`,
            fuelEstimateLabel: estBreakdown.fuelDetailLabel,
            tollEstimateLabel: estBreakdown.tollDetailLabel,
            parkingEstimateLabel: estBreakdown.parkingDetailLabel,
            bookingFeeLabel: `${locale === 'id' ? 'Mulai ' : 'From '}${formatCompactRupiah(BOOKING_SERVICE_FEE, locale)}`,
            agreedTotalLabel:
              estBreakdown.isCallMe || isAirport
                ? estBreakdown.totalStatusLabel
                : `${formatCompactRupiah(estBreakdown.subtotalBeforeFuelTollParking, locale)} — ${estBreakdown.totalStatusLabel}`,
            dpAmountLabel:
              estBreakdown.isCallMe || isAirport
                ? pending
                : `${formatCompactRupiah(estBreakdown.dpAmount, locale)} (${locale === 'id' ? '50% sementara' : '50% provisional'})`,
            remainingPaymentLabel:
              estBreakdown.isCallMe || isAirport
                ? pending
                : `${formatCompactRupiah(estBreakdown.remainingPayment, locale)} + BBM/tol/parkir`,
            consentStatusLabel: allConsented
              ? locale === 'id'
                ? `Disetujui 3/3 (${consent.bookingRefId})`
                : `Agreed 3/3 (${consent.bookingRefId})`
              : locale === 'id'
                ? 'Menunggu persetujuan 3 checkbox'
                : 'Awaiting 3 consent checkboxes',
          };
        })()}
      />
    </section>
  );
};
