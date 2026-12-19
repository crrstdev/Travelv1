import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Crosshair,
  ExternalLink,
  ImagePlus,
  MapPin,
  MessageCircle,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/fleetData';
import { TRANSLATIONS } from '../i18n/translations';
import type {
  FleetVehicle,
  Locale,
  PickupDropoffArea,
  VehicleSlug,
} from '../types/rental';
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsUrl,
  buildWhatsAppDirectBookingMessage,
  buildWhatsAppDirectBookingUrl,
  calculateBookingCostSummary,
  getTomorrowIso,
  isValidFutureRentalDate,
} from '../utils/bookingLogic';
import { LocationPickerModal } from './LocationPickerModal';

interface BookingSectionProps {
  locale: Locale;
  vehicles: FleetVehicle[];
  selectedVehicleSlug: VehicleSlug;
  onVehicleSlugChange: (slug: VehicleSlug) => void;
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
}) => {
  const dict = TRANSLATIONS[locale].booking;

  // All 17 required booking form fields
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [rentalDate, setRentalDate] = useState(getTomorrowIso());
  const [pickupTime, setPickupTime] = useState('08:00');
  const [durationDays, setDurationDays] = useState(1);
  const [passengerCount, setPassengerCount] = useState(4);
  const [destination, setDestination] = useState('');

  const [pickupArea, setPickupArea] = useState<PickupDropoffArea>('malang_kota');
  const [pickupAddress, setPickupAddress] = useState('');
  const [pickupLat, setPickupLat] = useState(-7.9773);
  const [pickupLng, setPickupLng] = useState(112.6368);
  const [pickupPhoto, setPickupPhoto] = useState<PhotoAttachment | null>(null);

  const [dropoffArea, setDropoffArea] = useState<PickupDropoffArea>('malang_kota');
  const [dropoffAddress, setDropoffAddress] = useState('');
  const [dropoffLat, setDropoffLat] = useState(-7.9797);
  const [dropoffLng, setDropoffLng] = useState(112.6304);
  const [dropoffPhoto, setDropoffPhoto] = useState<PhotoAttachment | null>(null);

  const [notes, setNotes] = useState('');

  const [mapModalTarget, setMapModalTarget] = useState<'pickup' | 'dropoff' | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [waResult, setWaResult] = useState<{ url: string; message: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const pickupFileInputRef = useRef<HTMLInputElement | null>(null);
  const dropoffFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (pickupPhoto?.previewUrl) URL.revokeObjectURL(pickupPhoto.previewUrl);
      if (dropoffPhoto?.previewUrl) URL.revokeObjectURL(dropoffPhoto.previewUrl);
    };
  }, [pickupPhoto, dropoffPhoto]);

  const activeVehicle =
    vehicles.find((v) => v.slug === selectedVehicleSlug) || vehicles[0];

  const costSummary = calculateBookingCostSummary({
    priceMode: activeVehicle.pricing.priceMode,
    dailyRate: activeVehicle.pricing.dailyRate,
    durationDays,
    pickupArea,
    dropoffArea,
    locale,
  });

  const handlePhotoChange = (
    target: 'pickup' | 'dropoff',
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    if (target === 'pickup') {
      if (pickupPhoto?.previewUrl) URL.revokeObjectURL(pickupPhoto.previewUrl);
      setPickupPhoto({ name: file.name, previewUrl });
    } else {
      if (dropoffPhoto?.previewUrl) URL.revokeObjectURL(dropoffPhoto.previewUrl);
      setDropoffPhoto({ name: file.name, previewUrl });
    }
  };

  const clearPhoto = (target: 'pickup' | 'dropoff') => {
    if (target === 'pickup') {
      if (pickupPhoto?.previewUrl) URL.revokeObjectURL(pickupPhoto.previewUrl);
      setPickupPhoto(null);
      if (pickupFileInputRef.current) pickupFileInputRef.current.value = '';
    } else {
      if (dropoffPhoto?.previewUrl) URL.revokeObjectURL(dropoffPhoto.previewUrl);
      setDropoffPhoto(null);
      if (dropoffFileInputRef.current) dropoffFileInputRef.current.value = '';
    }
  };

  const handleUseCurrentGps = (target: 'pickup' | 'dropoff') => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      if (target === 'pickup') {
        setPickupLat(pos.coords.latitude);
        setPickupLng(pos.coords.longitude);
      } else {
        setDropoffLat(pos.coords.latitude);
        setDropoffLng(pos.coords.longitude);
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!customerName.trim()) {
      setFormError(dict.validationName);
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 8) {
      setFormError(dict.validationPhone);
      return;
    }
    if (!isValidFutureRentalDate(rentalDate)) {
      setFormError(dict.validationDate);
      return;
    }
    if (!destination.trim()) {
      setFormError(dict.validationDestination);
      return;
    }
    if (!pickupAddress.trim()) {
      setFormError(dict.validationPickupAddress);
      return;
    }
    if (!dropoffAddress.trim()) {
      setFormError(dict.validationDropoffAddress);
      return;
    }

    const payload = {
      locale,
      whatsappNumber: SITE_CONFIG.whatsappNumber,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      vehicleName: activeVehicle.name,
      rentalDate,
      pickupTime,
      durationDays: Math.max(1, Number(durationDays) || 1),
      passengerCount: Math.max(1, Number(passengerCount) || 1),
      destination: destination.trim(),
      pickupArea,
      pickupAddress: pickupAddress.trim(),
      pickupLat,
      pickupLng,
      pickupPhotoName: pickupPhoto?.name,
      dropoffArea,
      dropoffAddress: dropoffAddress.trim(),
      dropoffLat,
      dropoffLng,
      dropoffPhotoName: dropoffPhoto?.name,
      priceMode: activeVehicle.pricing.priceMode,
      dailyRate: activeVehicle.pricing.dailyRate,
      notes,
    };

    const message = buildWhatsAppDirectBookingMessage(payload);
    const url = buildWhatsAppDirectBookingUrl(payload);
    setWaResult({ url, message });
    setCopied(false);
  };

  const handleCopyMessage = async () => {
    if (!waResult) return;
    try {
      await navigator.clipboard.writeText(waResult.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored cleanly
    }
  };

  const handleReset = () => {
    setCustomerName('');
    setCustomerPhone('');
    setRentalDate(getTomorrowIso());
    setPickupTime('08:00');
    setDurationDays(1);
    setPassengerCount(4);
    setDestination('');
    setPickupArea('malang_kota');
    setPickupAddress('');
    setDropoffArea('malang_kota');
    setDropoffAddress('');
    setNotes('');
    clearPhoto('pickup');
    clearPhoto('dropoff');
    setFormError(null);
    setWaResult(null);
  };

  const inputCls =
    'w-full px-3.5 py-2.5 bg-white border border-[#C9D0D5] text-[14px] text-[#15191D] placeholder:text-[#A5B2BB] focus:outline-none focus:border-[#15191D] transition-colors';
  const labelCls = 'block text-[11px] font-semibold tracking-[0.1em] uppercase text-[#303840] mb-1.5';

  return (
    <section
      id="booking"
      className="bg-white py-20 lg:py-28 border-b border-[#C9D0D5]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
        {/* Section Heading */}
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
          onSubmit={handleSubmit}
          className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
          noValidate
        >
          {/* Left Form Columns (All 17 Fields) */}
          <div className="lg:col-span-8 space-y-10">
            {/* Group 1: Customer & Vehicle */}
            <fieldset className="space-y-5">
              <legend className="font-display text-[20px] font-medium text-[#15191D] pb-2 border-b border-[#C9D0D5] w-full">
                {dict.sectionCustomer}
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bk-name" className={labelCls}>
                    {dict.fieldName} *
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    required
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
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder={dict.placeholderWhatsapp}
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="bk-vehicle" className={labelCls}>
                  {dict.fieldVehicle} *
                </label>
                <select
                  id="bk-vehicle"
                  value={selectedVehicleSlug}
                  onChange={(e) => onVehicleSlugChange(e.target.value as VehicleSlug)}
                  className={inputCls}
                >
                  {vehicles.map((v) => (
                    <option key={v.slug} value={v.slug}>
                      {v.name} — {v.categoryLabel[locale]} ({v.specs.passengers})
                    </option>
                  ))}
                </select>
              </div>
            </fieldset>

            {/* Group 2: Schedule & Trip */}
            <fieldset className="space-y-5">
              <legend className="font-display text-[20px] font-medium text-[#15191D] pb-2 border-b border-[#C9D0D5] w-full">
                {dict.sectionTrip}
              </legend>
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
                    max={activeVehicle.specs.passengersMax}
                    value={passengerCount}
                    onChange={(e) =>
                      setPassengerCount(
                        Math.max(1, Math.min(activeVehicle.specs.passengersMax, Number(e.target.value) || 1)),
                      )
                    }
                    className={`${inputCls} font-mono-num`}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="bk-dest" className={labelCls}>
                  {dict.fieldDestination} *
                </label>
                <input
                  id="bk-dest"
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder={dict.placeholderDestination}
                  className={inputCls}
                />
              </div>
            </fieldset>

            {/* Group 3: Pickup Location */}
            <fieldset className="space-y-5 bg-[#F4F6F7] p-5 sm:p-6 border border-[#C9D0D5]">
              <legend className="font-display text-[20px] font-medium text-[#15191D] pb-1">
                {dict.sectionPickup}
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bk-pickup-area" className={labelCls}>
                    {dict.fieldPickupArea} *
                  </label>
                  <select
                    id="bk-pickup-area"
                    value={pickupArea}
                    onChange={(e) => setPickupArea(e.target.value as PickupDropoffArea)}
                    className={inputCls}
                  >
                    <option value="malang_kota">{dict.areaMalangKota}</option>
                    <option value="kota_batu">{dict.areaKotaBatu}</option>
                    <option value="outside">{dict.areaOutside}</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="bk-pickup-addr" className={labelCls}>
                    {dict.fieldPickupAddress} *
                  </label>
                  <input
                    id="bk-pickup-addr"
                    type="text"
                    required
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    placeholder={dict.placeholderPickupAddress}
                    className={inputCls}
                  />
                </div>
              </div>

              {/* GPS Coordinate Controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div>
                  <p className={labelCls}>{dict.fieldPickupGps}</p>
                  <p className="font-mono-num text-[13px] text-[#15191D]">
                    {pickupLat.toFixed(5)}, {pickupLng.toFixed(5)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setMapModalTarget('pickup')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#15191D] hover:bg-[#303840] text-white text-[11px] font-semibold tracking-[0.08em] uppercase cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{dict.pickOnMap}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUseCurrentGps('pickup')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-[#C9D0D5] hover:border-[#15191D] text-[#15191D] text-[11px] font-semibold cursor-pointer"
                  >
                    <Crosshair className="w-3.5 h-3.5" />
                    <span>{dict.useMyLocation}</span>
                  </button>
                  <a
                    href={buildGoogleMapsUrl(pickupLat, pickupLng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-2 bg-white border border-[#C9D0D5] hover:border-[#15191D] text-[#303840] text-[11px] font-semibold"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Maps</span>
                  </a>
                </div>
              </div>

              {/* Photo Attachment */}
              <div className="pt-2 border-t border-[#C9D0D5]/80">
                <label className={labelCls}>{dict.fieldPickupPhoto}</label>
                <input
                  ref={pickupFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handlePhotoChange('pickup', e)}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => pickupFileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#303840]/35 hover:border-[#15191D] text-[#15191D] text-[11px] font-semibold tracking-[0.08em] uppercase cursor-pointer"
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>{dict.choosePhoto}</span>
                  </button>
                  <span className="text-[12px] text-[#303840]/80">{dict.photoHelper}</span>
                </div>
                {pickupPhoto && (
                  <div className="mt-3 flex items-center gap-3 bg-white p-2.5 border border-[#C9D0D5]">
                    <img
                      src={pickupPhoto.previewUrl}
                      alt={pickupPhoto.name}
                      className="w-14 h-14 object-cover border border-[#C9D0D5]"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] text-[#15191D] font-medium truncate">
                        {dict.photoSelectedPrefix} {pickupPhoto.name}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => clearPhoto('pickup')}
                      aria-label={dict.removePhoto}
                      className="px-2.5 py-1.5 text-[#303840] hover:text-[#15191D] inline-flex items-center gap-1 text-[11px] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{dict.removePhoto}</span>
                    </button>
                  </div>
                )}
              </div>
            </fieldset>

            {/* Group 4: Drop-off Location */}
            <fieldset className="space-y-5 bg-[#F4F6F7] p-5 sm:p-6 border border-[#C9D0D5]">
              <legend className="font-display text-[20px] font-medium text-[#15191D] pb-1">
                {dict.sectionDropoff}
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bk-dropoff-area" className={labelCls}>
                    {dict.fieldDropoffArea} *
                  </label>
                  <select
                    id="bk-dropoff-area"
                    value={dropoffArea}
                    onChange={(e) => setDropoffArea(e.target.value as PickupDropoffArea)}
                    className={inputCls}
                  >
                    <option value="malang_kota">{dict.areaMalangKota}</option>
                    <option value="kota_batu">{dict.areaKotaBatu}</option>
                    <option value="outside">{dict.areaOutside}</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="bk-dropoff-addr" className={labelCls}>
                    {dict.fieldDropoffAddress} *
                  </label>
                  <input
                    id="bk-dropoff-addr"
                    type="text"
                    required
                    value={dropoffAddress}
                    onChange={(e) => setDropoffAddress(e.target.value)}
                    placeholder={dict.placeholderDropoffAddress}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div>
                  <p className={labelCls}>{dict.fieldDropoffGps}</p>
                  <p className="font-mono-num text-[13px] text-[#15191D]">
                    {dropoffLat.toFixed(5)}, {dropoffLng.toFixed(5)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setMapModalTarget('dropoff')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#15191D] hover:bg-[#303840] text-white text-[11px] font-semibold tracking-[0.08em] uppercase cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{dict.pickOnMap}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUseCurrentGps('dropoff')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-[#C9D0D5] hover:border-[#15191D] text-[#15191D] text-[11px] font-semibold cursor-pointer"
                  >
                    <Crosshair className="w-3.5 h-3.5" />
                    <span>{dict.useMyLocation}</span>
                  </button>
                  <a
                    href={buildGoogleMapsDirectionsUrl(pickupLat, pickupLng, dropoffLat, dropoffLng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-2 bg-white border border-[#C9D0D5] hover:border-[#15191D] text-[#303840] text-[11px] font-semibold"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>{dict.openGoogleMaps}</span>
                  </a>
                </div>
              </div>

              <div className="pt-2 border-t border-[#C9D0D5]/80">
                <label className={labelCls}>{dict.fieldDropoffPhoto}</label>
                <input
                  ref={dropoffFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handlePhotoChange('dropoff', e)}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => dropoffFileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#303840]/35 hover:border-[#15191D] text-[#15191D] text-[11px] font-semibold tracking-[0.08em] uppercase cursor-pointer"
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>{dict.choosePhoto}</span>
                  </button>
                  <span className="text-[12px] text-[#303840]/80">{dict.photoHelper}</span>
                </div>
                {dropoffPhoto && (
                  <div className="mt-3 flex items-center gap-3 bg-white p-2.5 border border-[#C9D0D5]">
                    <img
                      src={dropoffPhoto.previewUrl}
                      alt={dropoffPhoto.name}
                      className="w-14 h-14 object-cover border border-[#C9D0D5]"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] text-[#15191D] font-medium truncate">
                        {dict.photoSelectedPrefix} {dropoffPhoto.name}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => clearPhoto('dropoff')}
                      aria-label={dict.removePhoto}
                      className="px-2.5 py-1.5 text-[#303840] hover:text-[#15191D] inline-flex items-center gap-1 text-[11px] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{dict.removePhoto}</span>
                    </button>
                  </div>
                )}
              </div>
            </fieldset>

            {/* Group 5: Notes */}
            <fieldset>
              <legend className="font-display text-[20px] font-medium text-[#15191D] pb-2 border-b border-[#C9D0D5] w-full mb-4">
                {dict.sectionNotes}
              </legend>
              <label htmlFor="bk-notes" className={labelCls}>
                {dict.fieldNotes}
              </label>
              <textarea
                id="bk-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={dict.placeholderNotes}
                className={inputCls}
              />
            </fieldset>
          </div>

          {/* Right Sticky Price Breakdown & Submit Column */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
            <div className="bg-[#15191D] text-white p-6 sm:p-7">
              <div className="aspect-[16/9] bg-[#303840]/60 p-4 flex items-center justify-center mb-5">
                <img
                  src={activeVehicle.sideImage}
                  alt={activeVehicle.sideImageAlt[locale]}
                  className="w-full h-full object-contain"
                />
              </div>

              <h3 className="font-display text-[22px] font-light text-white pb-3 border-b border-white/15">
                {dict.summaryTitle}
              </h3>

              <dl className="mt-4 space-y-3 text-[13px]">
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-[#A5B2BB]">{dict.summaryVehicle}</dt>
                  <dd className="text-white font-medium text-right">{activeVehicle.name}</dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-[#A5B2BB]">
                    {dict.summaryBaseRate} ({durationDays} {dict.durationDaysUnit})
                  </dt>
                  <dd className="font-mono-num text-white text-right">
                    {costSummary.baseLabel}
                  </dd>
                </div>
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
                <div className="pt-4 border-t border-white/15 flex items-baseline justify-between gap-3">
                  <dt className="text-[12px] tracking-[0.12em] uppercase text-[#C9D0D5]">
                    {dict.summaryTotal}
                  </dt>
                  <dd className="font-mono-num text-[20px] font-semibold text-white text-right">
                    {costSummary.totalLabel}
                  </dd>
                </div>
              </dl>

              {costSummary.locationFeeInfo.requiresConfirmation && (
                <div className="mt-4 p-3 bg-[#303840] border border-[#A5B2BB]/40 text-[12px] text-white flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#C9D0D5]" />
                  <span>{dict.summaryOutsideNotice}</span>
                </div>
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

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-white hover:bg-[#DFE4E8] text-[#15191D] text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{dict.submitWhatsapp}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 border border-white/25 hover:border-white text-[#C9D0D5] hover:text-white text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{dict.resetForm}</span>
                </button>
              </div>
            </div>

            {/* Generated WhatsApp Output + Honest Manual Photo Attachment Instructions */}
            {waResult && (
              <div
                aria-live="polite"
                className="bg-[#F4F6F7] border border-[#15191D] p-5 space-y-4"
              >
                <h4 className="font-display text-[19px] font-medium text-[#15191D]">
                  {dict.resultTitle}
                </h4>

                <div className="bg-white border border-[#C9D0D5] p-3.5 max-h-52 overflow-y-auto">
                  <pre className="whitespace-pre-wrap font-sans text-[12px] leading-relaxed text-[#303840]">
                    {waResult.message}
                  </pre>
                </div>

                <div className="bg-[#303840] text-white p-4 space-y-2 text-[12px] leading-relaxed">
                  <p className="font-semibold uppercase tracking-[0.08em] text-[11px] text-[#C9D0D5]">
                    {dict.resultAttachmentTitle}
                  </p>
                  <p>{dict.resultAttachmentWarning}</p>
                  {pickupPhoto || dropoffPhoto ? (
                    <ul className="list-disc pl-4 space-y-1 text-[#DFE4E8]">
                      {pickupPhoto && <li>{pickupPhoto.name}</li>}
                      {dropoffPhoto && <li>{dropoffPhoto.name}</li>}
                    </ul>
                  ) : (
                    <p className="text-[#C9D0D5]">{dict.resultNoPhotos}</p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <a
                    href={waResult.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#15191D] hover:bg-[#303840] text-white text-[12px] font-semibold tracking-[0.1em] uppercase transition-colors"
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

      {/* Interactive OpenStreetMap Leaflet Picker */}
      <LocationPickerModal
        isOpen={mapModalTarget !== null}
        target={mapModalTarget || 'pickup'}
        locale={locale}
        initialLat={mapModalTarget === 'dropoff' ? dropoffLat : pickupLat}
        initialLng={mapModalTarget === 'dropoff' ? dropoffLng : pickupLng}
        onClose={() => setMapModalTarget(null)}
        onConfirm={({ lat, lng, addressHint }) => {
          if (mapModalTarget === 'dropoff') {
            setDropoffLat(lat);
            setDropoffLng(lng);
            if (addressHint && !dropoffAddress.trim()) {
              setDropoffAddress(addressHint);
            }
          } else {
            setPickupLat(lat);
            setPickupLng(lng);
            if (addressHint && !pickupAddress.trim()) {
              setPickupAddress(addressHint);
            }
          }
          setMapModalTarget(null);
        }}
      />
    </section>
  );
};
