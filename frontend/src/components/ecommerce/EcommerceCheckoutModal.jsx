import React, { useState, useEffect, useEffectEvent, useRef } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useApp } from '../../context/AppContext';
import { soundService } from '../../services/soundService';
import { api } from '../../services/api';
import { downloadInvoice } from '../../utils/invoiceDownloader';
import confetti from 'canvas-confetti';
import 'leaflet/dist/leaflet.css';
import {
  X,
  QrCode,
  Banknote,
  CreditCard,
  CheckCircle2,
  Clock,
  ShieldCheck,
  MapPin,
  Phone,
  User,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Copy,
  Check,
  Bike,
  FileText,
  Coffee,
  RotateCcw,
  ChevronRight,
  AlertCircle,
  Navigation,
  LocateFixed
} from 'lucide-react';

export const EcommerceCheckoutModal = ({
  isOpen,
  onClose,
  orderData,
  onOrderPlaced,
  onOpenLiveDeliveryMap,
  onOpenAccountModal,
  onOpenInvoiceModal
}) => {
  const { isKhmer } = useLanguage();
  const { storeInfo } = useApp();
  const currencyRate = storeInfo?.currencyRate || 4100;
  const receiptItems = Array.isArray(orderData?.items)
    ? orderData.items
    : Array.isArray(orderData?.cartItems)
      ? orderData.cartItems
      : [];

  // Modal Flow Stages: 'PAYMENT' -> 'PROCESSING' -> 'SUCCESS'
  const [flowState, setFlowState] = useState('PAYMENT');
  const [checkoutStep, setCheckoutStep] = useState(orderData?.orderType === 'DELIVERY' ? 'LOCATION' : 'PAYMENT');
  const submitting = useRef(false);
  const [processingStep, setProcessingStep] = useState(1);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const [paymentMethod, setPaymentMethod] = useState('KHQR'); // 'KHQR' | 'CARD' | 'COD'
  const [khqrCurrency, setKhqrCurrency] = useState('USD'); // 'USD' | 'KHR'
  const [khqrRefreshKey, setKhqrRefreshKey] = useState(0);
  const [khqrData, setKhqrData] = useState(null);
  const [isKhqrLoading, setIsKhqrLoading] = useState(false);
  const [isCheckingKhqr, setIsCheckingKhqr] = useState(false);
  const [khqrError, setKhqrError] = useState('');
  const [cashChangeNote, setCashChangeNote] = useState('');
  const [cardDetails, setCardDetails] = useState({
    holderName: '',
    number: '',
    expiry: '',
    cvv: ''
  });
  const [cardError, setCardError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(300); // 5 mins
  const [isCopied, setIsCopied] = useState(false);
  const [deliveryPoint, setDeliveryPoint] = useState(null);
  const [pinConfirmed, setPinConfirmed] = useState(false);
  const [isLocatingPin, setIsLocatingPin] = useState(false);
  const [locationError, setLocationError] = useState('');
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const leafletRef = useRef(null);

  const isDelivery = orderData?.orderType === 'DELIVERY';
  const deliveryPointLatitude = deliveryPoint?.latitude;
  const deliveryPointLongitude = deliveryPoint?.longitude;
  const initialDeliveryLatitude = orderData?.deliveryLatitude ?? orderData?.latitude;
  const initialDeliveryLongitude = orderData?.deliveryLongitude ?? orderData?.longitude;

  const showInvoice = useEffectEvent(() => {
    onClose();
    onOpenInvoiceModal(confirmedOrder);
  });

  const canShowInvoice = Boolean(onOpenInvoiceModal);
  useEffect(() => {
    if (!isOpen || flowState !== 'SUCCESS' || !confirmedOrder || !canShowInvoice) return;
    const timer = setTimeout(() => showInvoice(), 1500);
    return () => clearTimeout(timer);
  }, [isOpen, flowState, confirmedOrder, canShowInvoice]);

  const manualCheck = useRef(null);
  const qrActive = secondsLeft > 0;
  useEffect(() => {
    setIsCheckingKhqr(false);
    return () => { manualCheck.current = null; };
  }, [isOpen, paymentMethod, khqrData, checkoutStep, flowState, qrActive]);

  // Reset or initialize on open
  useEffect(() => {
    if (isOpen) {
      submitting.current = false;
      setFlowState('PAYMENT');
      setCheckoutStep(orderData?.orderType === 'DELIVERY' ? 'LOCATION' : 'PAYMENT');
      setProcessingStep(1);
      setConfirmedOrder(null);
      setKhqrData(null);
      setKhqrError('');
      setCardError('');
      setSubmitError('');
      setSecondsLeft(300);
      setIsCopied(false);
      setPinConfirmed(false);
      setLocationError('');
      setIsLocatingPin(false);
      const latitude = Number(initialDeliveryLatitude);
      const longitude = Number(initialDeliveryLongitude);
      setDeliveryPoint(Number.isFinite(latitude) && Number.isFinite(longitude)
        ? { latitude, longitude }
        : null);
    }
  }, [
    isOpen,
    orderData?.orderType,
    initialDeliveryLatitude,
    initialDeliveryLongitude
  ]);

  // Generate the same server-configured KHQR used by POS.
  useEffect(() => {
    let timer = null;
    let isCancelled = false;

    if (isOpen && paymentMethod === 'KHQR' && orderData && flowState === 'PAYMENT' && checkoutStep === 'PAYMENT') {
      const billNumber = `ONL-${Date.now()}`;
      const qrAmount = khqrCurrency === 'KHR'
        ? Math.round((orderData.grandTotal || 0) * currencyRate)
        : Number(orderData.grandTotal || 0);

      setKhqrData(null);
      setKhqrError('');
      setSecondsLeft(300);
      setIsKhqrLoading(true);

      api.generateBakongQr({
        amount: qrAmount,
        currency: khqrCurrency,
        billNumber
      }).then((result) => {
        if (isCancelled) return;
        if (result?.success && result.khqr && result.md5 && result.qrImageUrl) {
          setKhqrData(result);
        } else {
          setKhqrError(result?.message || result?.error || 'Bakong did not return a valid QR code.');
        }
        setIsKhqrLoading(false);
      }).catch((error) => {
        if (isCancelled) return;
        setKhqrError(error.message || 'Unable to connect to the Bakong payment service.');
        setIsKhqrLoading(false);
      });

      timer = setInterval(() => {
        setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }

    return () => {
      isCancelled = true;
      if (timer) clearInterval(timer);
    };
  }, [isOpen, paymentMethod, khqrCurrency, khqrRefreshKey, currencyRate, orderData, flowState, checkoutStep]);

  // Real-time automatic Bakong payment check (stops automatically if QR expires)
  useEffect(() => {
    let pollTimer = null;
    let isCancelled = false;
    let paymentConfirmed = false;

    if (
      isOpen &&
      paymentMethod === 'KHQR' &&
      khqrData?.md5 &&
      secondsLeft > 0 &&
      flowState === 'PAYMENT' &&
      checkoutStep === 'PAYMENT'
    ) {
      const checkPaymentStatus = async () => {
        if (isCancelled || paymentConfirmed) return;
        try {
          const res = await api.checkBakongPayment(khqrData.md5);
          if (!isCancelled && res && res.paid) {
            paymentConfirmed = true;
            completeOrderInstantly('BAKONG_AUTO_CHECK');
          } else if (!isCancelled && ['ERROR', 'EXCEPTION', 'TOKEN_EXPIRED'].includes(res?.status)) {
            setKhqrError(res.message || 'Bakong payment status could not be verified.');
          }
        } catch (e) {
          console.error('Bakong auto-check error', e);
          if (!isCancelled) setKhqrError(`Payment status check failed: ${e.message}`);
        }
        if (!isCancelled && !paymentConfirmed) {
          pollTimer = setTimeout(checkPaymentStatus, 3000);
        }
      };
      pollTimer = setTimeout(checkPaymentStatus, 3000);
    }

    return () => {
      isCancelled = true;
      if (pollTimer) clearTimeout(pollTimer);
    };
  }, [isOpen, paymentMethod, khqrData?.md5, secondsLeft > 0, flowState, checkoutStep, orderData]);

  useEffect(() => {
    if (!isOpen || !isDelivery || checkoutStep !== 'LOCATION' || !mapContainerRef.current) return undefined;

    let cancelled = false;
    import('leaflet').then((module) => {
      if (cancelled || !mapContainerRef.current) return;
      const L = module.default || module;
      leafletRef.current = L;

      const hasDeliveryPoint = Number.isFinite(deliveryPointLatitude) && Number.isFinite(deliveryPointLongitude);
      const initialPoint = hasDeliveryPoint
        ? [deliveryPointLatitude, deliveryPointLongitude]
        : [11.5564, 104.9282];

      if (!mapRef.current) {
        const map = L.map(mapContainerRef.current, {
          scrollWheelZoom: false,
          zoomControl: true
        }).setView(initialPoint, 15);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);

        map.on('click', (event) => {
          const nextPoint = { latitude: event.latlng.lat, longitude: event.latlng.lng };
          setDeliveryPoint(nextPoint);
          setPinConfirmed(false);
          setLocationError('');

          if (markerRef.current) {
            markerRef.current.setLatLng(event.latlng);
          } else {
            markerRef.current = L.marker(event.latlng, {
              draggable: true,
              icon: L.divIcon({
                className: 'checkout-location-marker',
                html: '<div style="width:32px;height:32px;border-radius:50%;background:#047857;border:3px solid #fff;box-shadow:0 8px 18px rgba(28,25,23,.28);position:relative"><div style="position:absolute;left:50%;bottom:-7px;width:12px;height:12px;background:#047857;transform:translateX(-50%) rotate(45deg);border-right:2px solid #fff;border-bottom:2px solid #fff"></div></div>',
                iconSize: [32, 32],
                iconAnchor: [16, 16]
              })
            }).addTo(map);
            markerRef.current.on('dragstart', () => setPinConfirmed(false));
            markerRef.current.on('dragend', (dragEvent) => {
              const { lat, lng } = dragEvent.target.getLatLng();
              setDeliveryPoint({ latitude: lat, longitude: lng });
              setPinConfirmed(false);
              setLocationError('');
            });
          }
        });

        mapRef.current = map;
      }

      if (hasDeliveryPoint && !markerRef.current) {
        const icon = L.divIcon({
          className: 'checkout-location-marker',
          html: '<div style="width:32px;height:32px;border-radius:50%;background:#047857;border:3px solid #fff;box-shadow:0 8px 18px rgba(28,25,23,.28);position:relative"><div style="position:absolute;left:50%;bottom:-7px;width:12px;height:12px;background:#047857;transform:translateX(-50%) rotate(45deg);border-right:2px solid #fff;border-bottom:2px solid #fff"></div></div>',
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        });
        markerRef.current = L.marker(initialPoint, { draggable: true, icon }).addTo(mapRef.current);
        markerRef.current.on('dragstart', () => setPinConfirmed(false));
        markerRef.current.on('dragend', (dragEvent) => {
          const { lat, lng } = dragEvent.target.getLatLng();
          setDeliveryPoint({ latitude: lat, longitude: lng });
          setPinConfirmed(false);
          setLocationError('');
        });
      }
    }).catch((error) => {
      if (!cancelled) setLocationError(error?.message || 'The map could not be loaded. You can still place a pin once map tiles are available.');
    });

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
        leafletRef.current = null;
      }
    };
  }, [
    isOpen,
    isDelivery,
    checkoutStep,
    deliveryPointLatitude,
    deliveryPointLongitude
  ]);

  const handleUsePinLocation = () => {
    if (!navigator.geolocation) {
      setLocationError(isKhmer ? 'ឧបករណ៍នេះមិនគាំទ្រទីតាំងទេ។ សូមចុចផែនទីដើម្បីជ្រើសរើសទីតាំង។' : 'This device does not support location. Tap the map to place the pin manually.');
      return;
    }

    setIsLocatingPin(true);
    setLocationError('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextPoint = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };
        setDeliveryPoint(nextPoint);
        setPinConfirmed(false);
        setIsLocatingPin(false);

        if (mapRef.current && leafletRef.current) {
          const latLng = leafletRef.current.latLng([nextPoint.latitude, nextPoint.longitude]);
          mapRef.current.flyTo(latLng, 16);
          if (markerRef.current) {
            markerRef.current.setLatLng(latLng);
          } else {
            markerRef.current = leafletRef.current.marker(latLng, {
              draggable: true,
              icon: leafletRef.current.divIcon({
                className: 'checkout-location-marker',
                html: '<div style="width:32px;height:32px;border-radius:50%;background:#047857;border:3px solid #fff;box-shadow:0 8px 18px rgba(28,25,23,.28)"></div>',
                iconSize: [32, 32],
                iconAnchor: [16, 16]
              })
            }).addTo(mapRef.current);
            markerRef.current.on('dragstart', () => setPinConfirmed(false));
            markerRef.current.on('dragend', (event) => {
              const { lat, lng } = event.target.getLatLng();
              setDeliveryPoint({ latitude: lat, longitude: lng });
              setPinConfirmed(false);
            });
          }
        }
      },
      (error) => {
        setIsLocatingPin(false);
        setLocationError(error?.code === 1
          ? (isKhmer ? 'សិទ្ធិទីតាំងត្រូវបានបដិសេធ។ សូមជ្រើសរើសទីតាំងដោយផ្ទាល់លើផែនទី។' : 'Location permission was denied. Place the pin directly on the map instead.')
          : (isKhmer ? 'រកទីតាំងមិនបានទេ។ សូមផ្លាស់ទីម្គុំដោយផ្ទាល់លើផែនទី។' : 'Current location is unavailable. Place or adjust the pin directly on the map.'));
      },
      { enableHighAccuracy: true, timeout: 9000, maximumAge: 5000 }
    );
  };

  if (!isOpen || !orderData) return null;

  const formatCountdown = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleCopyKhqr = () => {
    if (khqrData?.khqr) {
      navigator.clipboard.writeText(khqrData.khqr);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleRegenerateKhqr = () => {
    setKhqrRefreshKey((k) => k + 1);
  };

  const handleManualKhqrCheck = async () => {
    if (!khqrData?.md5 || !qrActive || manualCheck.current) return;
    const request = {};
    manualCheck.current = request;
    setIsCheckingKhqr(true);
    setKhqrError('');
    try {
      const res = await api.checkBakongPayment(khqrData.md5);
      if (manualCheck.current !== request) return;
      if (res && res.paid) {
        completeOrderInstantly('BAKONG_MANUAL_CHECK');
      } else {
        setKhqrError(
          res?.message ||
          (isKhmer
            ? 'មិនទាន់ឃើញការទូទាត់ទេ។ សូមស្កេនរួចសាកល្បងម្តងទៀត។'
            : 'Payment not detected yet. Please complete scan in your banking app and retry.')
        );
      }
    } catch (e) {
      if (manualCheck.current === request) setKhqrError(e.message || 'Payment verification failed.');
    } finally {
      if (manualCheck.current === request) {
        manualCheck.current = null;
        setIsCheckingKhqr(false);
      }
    }
  };

  const formatCardNumber = (val) =>
    val.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');

  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  };

  const handleCardPaymentSubmit = () => {
    const digits = cardDetails.number.replace(/\D/g, '');
    if (!cardDetails.holderName.trim()) {
      setCardError(isKhmer ? 'សូមបញ្ចូលឈ្មោះម្ចាស់កាត' : 'Please enter the cardholder name.');
      return;
    }
    if (digits.length < 13 || digits.length > 16) {
      setCardError(isKhmer ? 'លេខកាតមិនត្រឹមត្រូវ (ត្រូវមាន 13-16 ខ្ទង់)' : 'Please enter a valid 13–16 digit card number.');
      return;
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardDetails.expiry)) {
      setCardError(isKhmer ? 'ថ្ងៃផុតកំណត់ត្រូវតែជា MM/YY' : 'Expiry date must be in MM/YY format.');
      return;
    }
    if (!/^\d{3,4}$/.test(cardDetails.cvv.trim())) {
      setCardError(isKhmer ? 'លេខ CVV ត្រូវមាន 3 ឬ 4 ខ្ទង់' : 'Security code (CVV) must be 3 or 4 digits.');
      return;
    }
    setCardError('');
    completeOrderInstantly(`CARD_${digits.slice(-4)}`);
  };

  // Instant order completion without manual confirmation steps for scan
  const completeOrderInstantly = async (verificationSource = 'AUTO') => {
    if (isDelivery && (!pinConfirmed || !deliveryPoint)) {
      setCheckoutStep('LOCATION');
      setLocationError(isKhmer
        ? 'សូមផ្លាស់ទី និងបញ្ជាក់ម្គុំនៅលើផែនទី មុនពេលទូទាត់។'
        : 'Place and confirm your delivery pin before continuing to payment.');
      return;
    }
    if (submitting.current) return;
    submitting.current = true;
    setSubmitError('');
    setFlowState('PROCESSING');
    const orderNumber = `ORD-ONL-${Math.floor(1000 + Math.random() * 9000)}`;
    const backendPaymentMethod = paymentMethod === 'KHQR'
      ? 'BAKONG_KHQR'
      : paymentMethod === 'CARD'
        ? 'CARD'
        : 'CASH';

    const newOrderPayload = {
      id: `ord-onl-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
      orderNumber,
      channel: 'ONLINE_ECOMMERCE',
      orderType: orderData.orderType || 'DELIVERY',
      deliveryType: orderData.deliveryType || 'STANDARD',
      deliveryMethod: orderData.deliveryMethod || (orderData.orderType === 'DELIVERY' ? 'Standard Delivery (20-30 mins)' : 'Store Pickup'),
      deliveryTimeEstimate: orderData.deliveryTimeEstimate || (orderData.orderType === 'DELIVERY' ? '20-30 mins' : '10-15 mins'),
      status: 'IN_PREPARATION',
      createdAt: new Date().toISOString(),
      customerId: orderData.customerId,
      customerEmail: orderData.customerEmail,
      customerName: orderData.customerName,
      customerPhone: orderData.customerPhone,
      carrier: orderData.carrier || 'Cellcard 4G LTE',
      deliveryAddress: orderData.deliveryAddress,
      deliveryLatitude: isDelivery && deliveryPoint ? deliveryPoint.latitude : null,
      deliveryLongitude: isDelivery && deliveryPoint ? deliveryPoint.longitude : null,
      deliveryNotes: orderData.deliveryNotes,
      pickupBranch: orderData.pickupBranch,
      items: (orderData.cartItems || []).map((item) => ({
        productId: item.productId,
        name: item.name,
        nameKm: item.nameKm,
        price: item.unitPrice,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        total: item.totalPrice,
        size: item.size,
        ice: item.ice,
        sweetness: item.sweetness,
        milk: item.milk,
        addons: item.addons,
        specialNote: item.specialNote
      })),
      subtotal: orderData.subtotal,
      discount: orderData.discount || 0,
      appliedPromo: orderData.appliedPromo,
      deliveryFee: orderData.deliveryFee || 0,
      total: orderData.grandTotal,
      rielTotal: orderData.rielGrandTotal || Math.round(orderData.grandTotal * currencyRate).toLocaleString(),
      paymentMethod: backendPaymentMethod,
      paymentStatus: paymentMethod === 'COD' ? 'PENDING_ON_DELIVERY' : 'PAID',
      cashChangeNote: paymentMethod === 'COD' ? cashChangeNote : null,
      notes: `Online Store (${orderData.orderType === 'DELIVERY' ? 'Standard Phnom Penh Delivery (20-30m)' : 'Store Pickup'}) [Verified: ${verificationSource}]`
    };

    try {
      const confirmedOrderResult = await onOrderPlaced(newOrderPayload);
      console.log('✅ Order placement result:', confirmedOrderResult);
      setConfirmedOrder(confirmedOrderResult);

      // Celebrate with Ka-Ching chime & Confetti
      try {
        soundService.playKaChing();
        soundService.playKhmerPaymentSuccessSound({ paymentMethod: backendPaymentMethod, amount: orderData.grandTotal, currency: 'USD' });
        confetti({
          particleCount: 75,
          spread: 85,
          origin: { y: 0.6 },
          colors: ['#D97706', '#10B981', '#F59E0B', '#3B82F6']
        });
      } catch (e) { }

      setFlowState('SUCCESS');
    } catch (error) {
      console.error('❌ Order placement failed:', error);
      submitting.current = false;
      setSubmitError(error?.message || (isKhmer ? 'មិនអាចភ្ជាប់ទៅម៉ាស៊ីនមេ' : 'Unable to connect to server'));
      setFlowState('UNCONFIRMED');
      setProcessingStep(0);
      return;
    }

  };

  const handleDownloadInvoice = () => {
    if (confirmedOrder) {
      downloadInvoice(confirmedOrder);
      if (onOpenInvoiceModal) {
        onClose();
        onOpenInvoiceModal(confirmedOrder);
      }
    }
  };

  const handleOpenLiveMap = () => {
    if (confirmedOrder && onOpenLiveDeliveryMap) {
      onClose();
      onOpenLiveDeliveryMap(confirmedOrder);
    }
  };

  const displayQrSource = khqrData?.qrImageUrl || khqrData?.qrImage;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-md animate-fade-in font-sans">
      <div
        className="relative w-full max-w-xl bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh] animate-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600">
              {flowState === 'SUCCESS' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ) : flowState === 'PROCESSING' ? (
                <Coffee className="w-5 h-5 text-emerald-600 animate-spin" />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="font-black text-base sm:text-lg text-slate-900">
                {flowState === 'SUCCESS'
                  ? (isKhmer ? 'ការកុម្ម៉ង់បានជោគជ័យ' : 'Order Placed & Confirmed')
                  : flowState === 'PROCESSING'
                    ? (isKhmer ? 'កំពុងដំណើរការទូទាត់ប្រាក់...' : 'Processing Payment...')
                    : (isKhmer ? 'ការទូទាត់ & បញ្ជាក់ការកុម្ម៉ង់' : 'Payment & Order Confirmation')}
              </h3>
              <p className="text-xs text-slate-500">
                Aroma Coffee Storefront • Phnom Penh Delivery
              </p>
            </div>
          </div>
          {flowState !== 'PROCESSING' && (
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* =========================================================================
            STAGE 1: PAYMENT METHOD SELECTION & BAKONG KHQR SCANNING
           ========================================================================= */}
        {flowState === 'PROCESSING' && (
          <div className="p-6 flex flex-col items-center gap-3">
            <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            <p role="status" className="text-sm text-slate-600">{isKhmer ? 'កំពុងបញ្ជាក់ការកម្ម៉ង់…' : 'Confirming your order...'}</p>
          </div>
        )}
        {flowState === 'UNCONFIRMED' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {/* Order Summary as Invoice Style */}
            <div className="bg-white border-2 border-rose-200 rounded-xl overflow-hidden">
              {/* Header */}
              <div className="bg-rose-50 border-b border-rose-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-black text-rose-900">
                      {isKhmer ? 'សេចក្តីសង្ខេបការកម្ម៉ង់' : 'Order Summary'}
                    </h3>
                    <p className="text-xs text-rose-600 mt-1">
                      {isKhmer ? 'ការកម្ម៉ង់មិនទាន់បញ្ជាក់' : 'Order Not Confirmed Yet'}
                    </p>
                  </div>
                  <FileText className="w-8 h-8 text-rose-600" />
                </div>
              </div>

              {/* Order Items */}
              <div className="p-4 space-y-3">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  {isKhmer ? 'ទំនិញ' : 'Items'}
                </div>
                {receiptItems.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-start text-sm border-b border-slate-100 pb-2">
                    <div className="flex-1">
                      <p className="font-semibold text-slate-900">{item.name}</p>
                      {item.specialNote && (
                        <p className="text-xs text-slate-500 mt-0.5">{item.specialNote}</p>
                      )}
                    </div>
                    <div className="text-right ml-3">
                      <p className="font-semibold text-slate-900">
                        ${Number(item.total ?? item.totalPrice ?? 0).toFixed(2)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.quantity} × ${Number(item.unitPrice ?? 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}

                {/* Totals */}
                <div className="pt-3 space-y-2 border-t-2 border-slate-200">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">{isKhmer ? 'សរុបរង' : 'Subtotal'}</span>
                    <span className="font-semibold">${orderData.subtotal.toFixed(2)}</span>
                  </div>
                  {orderData.deliveryFee > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">{isKhmer ? 'ថ្លៃដឹកជញ្ជូន' : 'Delivery Fee'}</span>
                      <span className="font-semibold">${orderData.deliveryFee.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-black pt-2 border-t border-slate-200">
                    <span className="text-slate-900">{isKhmer ? 'សរុបសរុប' : 'Total'}</span>
                    <span className="text-emerald-700">${orderData.grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Customer Info */}
                <div className="pt-3 border-t border-slate-200 space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-slate-600">
                    <User className="w-4 h-4" />
                    <span>{orderData.customerName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Phone className="w-4 h-4" />
                    <span>{orderData.customerPhone}</span>
                  </div>
                  {orderData.orderType === 'DELIVERY' && (
                    <div className="flex items-start gap-2 text-slate-600">
                      <MapPin className="w-4 h-4 mt-0.5" />
                      <span className="flex-1">{orderData.deliveryAddress}</span>
                    </div>
                  )}
                </div>

                {/* Error Message */}
                <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-rose-900 mb-1">
                        {submitError || (isKhmer ? 'មិនអាចភ្ជាប់ទៅម៉ាស៊ីនមេ' : 'Unable to connect to server')}
                      </p>
                      <p className="text-xs text-rose-700">
                        {isKhmer
                          ? 'សូមពិនិត្យការតភ្ជាប់អ៊ីនធឺណិតរបស់អ្នក ឬព្យាយាមវិធីទូទាត់ផ្សេងទៀត។'
                          : 'Please check your connection or try again with another payment method.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex gap-2">
                <button
                  type="button"
                  onClick={() => setFlowState('PAYMENT')}
                  className="flex-1 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold rounded-xl transition flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  {isKhmer ? 'ព្យាយាមម្តងទៀត' : 'Try Again'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-sm font-semibold rounded-xl transition"
                >
                  {isKhmer ? 'បិទ' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        )}
        {flowState === 'PAYMENT' && (
          <>
            {isDelivery && checkoutStep === 'LOCATION' && (
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-slate-800 bg-white">
                <div className="grid grid-cols-3 gap-2" aria-label="Checkout progress">
                  <div className="border-b-2 border-emerald-600 pb-2 text-xs font-black text-emerald-800">
                    1 · {isKhmer ? 'ការដឹកជញ្ជូន' : 'Delivery'}
                  </div>
                  <div className="border-b-2 border-slate-200 pb-2 text-xs font-bold text-slate-400">
                    2 · {isKhmer ? 'ទូទាត់' : 'Payment'}
                  </div>
                  <div className="border-b-2 border-slate-200 pb-2 text-xs font-bold text-slate-400">
                    3 · {isKhmer ? 'បញ្ជាក់' : 'Confirmation'}
                  </div>
                </div>
                <div className="space-y-1">
                  <h4 className="text-lg font-black text-slate-900">
                    {isKhmer ? 'បញ្ជាក់ទីតាំងដឹកជញ្ជូន' : 'Confirm delivery location'}
                  </h4>
                  <p className="text-xs text-slate-600">
                    {isKhmer
                      ? 'ចុចផែនទី ឬអូសម្គុំទៅកន្លែងច្បាស់លាស់ រួចបញ្ជាក់មុនពេលទៅទូទាត់។'
                      : 'Tap the map or drag the pin to the exact drop-off point, then confirm it before payment.'}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-start gap-2 text-sm">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        {isKhmer ? 'អាសយដ្ឋាន' : 'Delivery address'}
                      </p>
                      <p className="break-words font-semibold text-slate-900">{orderData.deliveryAddress}</p>
                    </div>
                  </div>
                </div>
                <div
                  ref={mapContainerRef}
                  className="h-64 w-full overflow-hidden rounded-2xl border border-slate-300 bg-slate-100"
                  aria-label={isKhmer ? 'ផែនទីជ្រើសរើសទីតាំងដឹកជញ្ជូន' : 'Delivery location map'}
                />
                {locationError && (
                  <p role="alert" className="flex items-start gap-2 text-xs font-semibold text-rose-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{locationError}</span>
                  </p>
                )}
                {deliveryPoint && (
                  <p className="text-[11px] font-mono text-slate-500">
                    {deliveryPoint.latitude.toFixed(6)}, {deliveryPoint.longitude.toFixed(6)}
                  </p>
                )}
                <button
                  type="button"
                  onClick={handleUsePinLocation}
                  disabled={isLocatingPin}
                  className="w-full min-h-11 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-wait disabled:opacity-60"
                >
                  <span className="flex items-center justify-center gap-2">
                    <LocateFixed className={`h-4 w-4 ${isLocatingPin ? 'animate-pulse' : ''}`} />
                    {isLocatingPin
                      ? (isKhmer ? 'កំពុងរកទីតាំង…' : 'Finding location…')
                      : (isKhmer ? 'ប្រើទីតាំងបច្ចុប្បន្ន' : 'Use my current location')}
                  </span>
                </button>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!deliveryPoint) {
                        setLocationError(isKhmer
                          ? 'សូមចុចផែនទីដើម្បីដាក់ម្គុំមុនពេលបញ្ជាក់។'
                          : 'Tap the map to place a pin before confirming.');
                        return;
                      }
                      setPinConfirmed(true);
                      setLocationError('');
                    }}
                    disabled={pinConfirmed || !deliveryPoint}
                    className="min-h-12 rounded-2xl border border-slate-300 bg-white px-4 text-sm font-black text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {pinConfirmed
                      ? (isKhmer ? '✓ បានបញ្ជាក់ម្គុំ' : '✓ Pin confirmed')
                      : (isKhmer ? 'បញ្ជាក់ម្គុំ' : 'Confirm pin')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('PAYMENT')}
                    disabled={!pinConfirmed}
                    className="min-h-12 rounded-2xl bg-emerald-700 px-4 text-sm font-black text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
                  >
                    <span className="flex items-center justify-center gap-2">
                      {isKhmer ? 'បន្តទៅការទូទាត់' : 'Continue to payment'}
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </button>
                </div>
                {!pinConfirmed && (
                  <p className="text-center text-xs font-semibold text-slate-500">
                    {isKhmer
                      ? 'ត្រូវបញ្ជាក់ម្គុំមុនពេលបន្តទៅការទូទាត់'
                      : 'A confirmed pin is required before continuing'}
                  </p>
                )}
              </div>
            )}
            {(!isDelivery || checkoutStep === 'PAYMENT') && (
              <div className="contents">
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-slate-800 bg-white">
                  {/* Checkout Progress & Back to Location */}
                  {isDelivery && (
                    <div className="space-y-2">
                      <div className="grid grid-cols-3 gap-2" aria-label="Checkout progress">
                        <div className="border-b-2 border-emerald-600 pb-2 text-xs font-bold text-emerald-700">
                          ✓ 1 · {isKhmer ? 'ការដឹកជញ្ជូន' : 'Delivery'}
                        </div>
                        <div className="border-b-2 border-emerald-600 pb-2 text-xs font-black text-emerald-800">
                          2 · {isKhmer ? 'ទូទាត់' : 'Payment'}
                        </div>
                        <div className="border-b-2 border-slate-200 pb-2 text-xs font-bold text-slate-400">
                          3 · {isKhmer ? 'បញ្ជាក់' : 'Confirmation'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCheckoutStep('LOCATION')}
                        className="text-xs font-bold text-emerald-700 hover:text-emerald-900 hover:underline cursor-pointer"
                      >
                        ← {isKhmer ? 'កែប្រែទីតាំងដឹកជញ្ជូន' : 'Change delivery pin'}
                      </button>
                    </div>
                  )}

                  {/* Customer & Destination Summary Pill */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-900 flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{orderData.customerName}</span>
                        </span>
                        <span className="font-mono text-slate-500 text-[11px]">
                          ({orderData.customerPhone})
                        </span>
                        {orderData.orderType === 'DELIVERY' ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 font-bold text-[10px] flex items-center gap-1">
                            <Bike className="w-3 h-3 text-emerald-600" />
                            <span>Standard (20-30m)</span>
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-slate-200 border border-slate-300 text-slate-700 font-bold text-[10px]">
                            Pickup
                          </span>
                        )}
                      </div>
                      <p className="text-slate-600 flex items-center gap-1 text-[11px] truncate max-w-xs sm:max-w-md">
                        <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
                        <span>
                          {orderData.orderType === 'DELIVERY'
                            ? orderData.deliveryAddress
                            : `Pickup at ${orderData.pickupBranch?.name || 'Aroma Coffee Roastery BKK1'}`}
                        </span>
                      </p>
                      {orderData.deliveryNotes && (
                        <p className="text-[10px] text-slate-500 italic">
                          Note: "{orderData.deliveryNotes}"
                        </p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">
                        {orderData.orderType === 'DELIVERY'
                          ? (orderData.deliveryFee === 0 ? <span className="text-emerald-600 font-bold">Delivery Free</span> : 'Delivery $1.00')
                          : 'Store Pickup'}
                      </span>
                      <span className="font-mono font-black text-emerald-700 text-sm sm:text-base">
                        ${orderData.grandTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Payment Method Switcher: KHQR vs CARD vs COD/Pickup */}
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-wider text-slate-700 block">
                      {isKhmer ? 'ជ្រើសរើសវិធីសាស្ត្រទូទាត់ប្រាក់' : 'Select Payment Method'}
                    </label>
                    <div className={process.env.NODE_ENV === 'development' ? 'grid grid-cols-1 sm:grid-cols-3 gap-2.5' : 'grid grid-cols-1 sm:grid-cols-2 gap-2.5'}>
                      <button
                        type="button"
                        onClick={() => { setPaymentMethod('KHQR'); setCardError(''); }}
                        className={`p-3 rounded-2xl border flex items-center gap-3 transition cursor-pointer text-left ${paymentMethod === 'KHQR'
                          ? 'bg-rose-50 border-2 border-rose-500 text-rose-800 shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                      >
                        <div className="w-9 h-9 rounded-xl bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
                          <QrCode className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-xs text-slate-900">Bakong KHQR</p>
                          <p className="text-[10px] text-slate-500 font-mono">ABA / Wing / ACLEDA</p>
                        </div>
                      </button>

                      {process.env.NODE_ENV === 'development' && (
                        <button
                          type="button"
                          onClick={() => { setPaymentMethod('CARD'); setKhqrError(''); }}
                          className={`p-3 rounded-2xl border flex items-center gap-3 transition cursor-pointer text-left ${paymentMethod === 'CARD'
                            ? 'bg-sky-50 border-2 border-sky-600 text-sky-900 shadow-sm'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                        >
                          <div className="w-9 h-9 rounded-xl bg-sky-100 border border-sky-200 flex items-center justify-center text-sky-700 shrink-0">
                            <CreditCard className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-bold text-xs text-slate-900">
                              {isKhmer ? 'កាតឥណទាន / ឥណពន្ធ' : 'Credit / Debit Card'}
                            </p>
                            <p className="text-[10px] text-slate-500 font-mono">Demo only - use test data</p>
                          </div>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => { setPaymentMethod('COD'); setCardError(''); setKhqrError(''); }}
                        className={`p-3 rounded-2xl border flex items-center gap-3 transition cursor-pointer text-left ${paymentMethod === 'COD'
                          ? 'bg-emerald-50 border-2 border-emerald-600 text-emerald-800 shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                      >
                        <div className="w-9 h-9 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                          <Banknote className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-xs text-slate-900">
                            {isDelivery
                              ? (isKhmer ? 'ទូទាត់ពេលដឹកជញ្ជូន' : 'Cash on Delivery')
                              : (isKhmer ? 'ទូទាត់នៅហាង' : 'Pay at Store')}
                          </p>
                          <p className="text-[10px] text-slate-500 font-mono">USD / KHR Cash</p>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* KHQR Presentation Screen */}
                  {paymentMethod === 'KHQR' && (
                    <div className="p-4 sm:p-5 rounded-3xl bg-slate-50 border border-slate-200 text-center space-y-3.5 shadow-sm">
                      {/* National Bank of Cambodia KHQR Header */}
                      <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-rose-600 text-white font-black text-xs shadow-md">
                        <span className="tracking-wider">KHQR</span>
                        <div className="flex items-center gap-1 bg-rose-700/70 rounded-lg p-0.5 text-[10px]">
                          {['USD', 'KHR'].map((curr) => (
                            <button
                              key={curr}
                              type="button"
                              onClick={() => setKhqrCurrency(curr)}
                              className={`px-2 py-0.5 rounded-md font-bold transition cursor-pointer ${khqrCurrency === curr ? 'bg-white text-rose-700' : 'text-rose-100 hover:text-white'
                                }`}
                            >
                              {curr}
                            </button>
                          ))}
                        </div>
                        <span className="font-mono text-[11px] flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{formatCountdown(secondsLeft)}</span>
                        </span>
                      </div>

                      {/* QR Image Frame */}
                      <div className="relative inline-block p-4 bg-white rounded-3xl shadow-md border-4 border-rose-500/20">
                        {secondsLeft === 0 ? (
                          <div className="w-48 h-48 sm:w-56 sm:h-56 flex flex-col items-center justify-center gap-3">
                            <AlertCircle className="w-10 h-10 text-rose-600" />
                            <p className="text-xs font-bold text-slate-800">
                              {isKhmer ? 'កូដ QR បានផុតកំណត់' : 'KHQR Code Expired'}
                            </p>
                            <button
                              type="button"
                              onClick={handleRegenerateKhqr}
                              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>{isKhmer ? 'បង្កើត QR ថ្មី' : 'Regenerate QR'}</span>
                            </button>
                          </div>
                        ) : isKhqrLoading ? (
                          <div className="w-48 h-48 sm:w-56 sm:h-56 flex flex-col items-center justify-center gap-2">
                            <div className="w-8 h-8 border-3 border-rose-600 border-t-transparent rounded-full animate-spin" />
                            <span className="text-[11px] font-bold text-slate-700">Generating KHQR...</span>
                          </div>
                        ) : displayQrSource ? (
                          <img
                            src={displayQrSource}
                            alt="National Bank of Cambodia KHQR"
                            className="w-48 h-48 sm:w-56 sm:h-56 object-contain rounded-xl"
                          />
                        ) : (
                          <div className="w-48 h-48 sm:w-56 sm:h-56 flex flex-col items-center justify-center gap-2 text-slate-500">
                            <QrCode className="w-12 h-12 text-rose-600 opacity-60" />
                            <span className="text-xs font-bold text-slate-700">
                              {khqrError ? 'Bakong QR unavailable' : 'Waiting for Bakong QR'}
                            </span>
                            <button
                              type="button"
                              onClick={handleRegenerateKhqr}
                              className="mt-1 px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-[11px] font-bold cursor-pointer"
                            >
                              {isKhmer ? 'សាកល្បងម្តងទៀត' : 'Retry QR'}
                            </button>
                          </div>
                        )}
                      </div>
                      {khqrError && (
                        <p role="alert" className="text-xs font-semibold text-rose-700">
                          {khqrError}
                        </p>
                      )}

                      {/* Total Amount in USD & KHR */}
                      <div className="space-y-0.5">
                        <p className="font-mono text-2xl font-black text-slate-900">
                          ${orderData.grandTotal.toFixed(2)} USD
                        </p>
                        <p className="font-mono text-xs text-emerald-700 font-bold">
                          ≈ {orderData.rielGrandTotal || Math.round(orderData.grandTotal * 4100).toLocaleString()} ៛ KHR
                        </p>
                        <p className="text-[11px] text-slate-500 pt-1">
                          {isKhmer
                            ? 'ស្កេនជាមួយ App ធនាគារណាក៏បាន (ABA Mobile, Wing, ACLEDA, Bakong, Canadia...)'
                            : 'Scan with any Cambodian Banking App (ABA, Wing, ACLEDA, Bakong)'}
                        </p>
                      </div>

                      {/* Copy & Deeplink Options */}
                      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                        {/* Demo Mode: Simulate Payment Success */}
                        {process.env.NODE_ENV === 'development' && (
                          <button
                            type="button"
                            onClick={() => {
                              completeOrderInstantly("BAKONG_DEMO");
                            }}
                            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white font-bold text-xs transition flex items-center gap-1.5 cursor-pointer shadow-md"
                            title="Demo Mode: Simulate successful payment"
                          >
                            <span>🎭</span>
                            <span>{isKhmer ? 'ទទួលការទូទាត់ជោគជ័យ (សាកល្បង)' : 'Demo Payment'}</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={handleCopyKhqr}
                          className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                          <span>{isCopied ? 'បានចម្លងរួច!' : (isKhmer ? 'ចម្លងកូដ KHQR' : 'Copy Code')}</span>
                        </button>

                        {khqrData?.deeplink && (
                          <a
                            href={khqrData.deeplink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-rose-600 font-bold text-xs transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                            title="Open directly in Bakong app"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Bakong App</span>
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Credit / Debit Card Presentation Screen */}
                  {paymentMethod === 'CARD' && (
                    <div className="p-4 sm:p-5 rounded-3xl bg-slate-50 border border-slate-200 space-y-3.5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sky-800 font-bold text-xs">
                          <CreditCard className="w-4 h-4" />
                          <span>{isKhmer ? 'ព័ត៌មានកាតឥណទាន / ឥណពន្ធ' : 'Card Payment Details'}</span>
                        </div>
                        <span className="text-[10px] font-mono font-bold text-slate-500">VISA • MC • UNIONPAY</span>
                      </div>

                      <div className="space-y-2.5">
                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-1">
                            {isKhmer ? 'ឈ្មោះម្ចាស់កាត' : 'Cardholder Name'}
                          </label>
                          <input
                            type="text"
                            value={cardDetails.holderName}
                            onChange={(e) => setCardDetails((prev) => ({ ...prev, holderName: e.target.value }))}
                            placeholder="SOPHEA KEM"
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-1">
                            {isKhmer ? 'លេខកាត' : 'Card Number'}
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={cardDetails.number}
                            onChange={(e) => setCardDetails((prev) => ({ ...prev, number: formatCardNumber(e.target.value) }))}
                            placeholder="4242 4242 4242 4242"
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="text-[11px] font-bold text-slate-700 block mb-1">
                              {isKhmer ? 'ថ្ងៃផុតកំណត់ (MM/YY)' : 'Expiry (MM/YY)'}
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              value={cardDetails.expiry}
                              onChange={(e) => setCardDetails((prev) => ({ ...prev, expiry: formatExpiry(e.target.value) }))}
                              placeholder="08/28"
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-bold text-slate-700 block mb-1">CVV / CVC</label>
                            <input
                              type="password"
                              inputMode="numeric"
                              maxLength={4}
                              value={cardDetails.cvv}
                              onChange={(e) => setCardDetails((prev) => ({ ...prev, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                              placeholder="123"
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500"
                            />
                          </div>
                        </div>

                        {cardError && (
                          <p role="alert" className="text-xs font-semibold text-rose-700 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{cardError}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* COD Presentation Screen */}
                  {paymentMethod === 'COD' && (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs">
                        <Banknote className="w-4 h-4" />
                        <span>{isKhmer ? 'ទូទាត់ប្រាក់សុទ្ធពេលអ្នកដឹកជញ្ជូនមកដល់' : 'Cash on Delivery Details'}</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {isKhmer
                          ? `សូមត្រៀមប្រាក់ចំនួន $${orderData.grandTotal.toFixed(2)} USD (ឬប្រហែល ${orderData.rielGrandTotal} ៛) ជូនអ្នកដឹកជញ្ជូនពេលទទួលភេសជ្ជៈ។`
                          : `Please prepare $${orderData.grandTotal.toFixed(2)} USD or equivalent in Cambodian Riel upon arrival.`}
                      </p>
                      <div className="space-y-1 pt-1">
                        <label className="text-[11px] font-bold text-slate-700">
                          {isKhmer ? 'កំណត់សម្គាល់អាប់ប្រាក់ (បើមាន)' : 'Need change? (e.g. paying with $20 or 100,000 KHR)'}
                        </label>
                        <input
                          type="text"
                          value={cashChangeNote}
                          onChange={(e) => setCashChangeNote(e.target.value)}
                          placeholder="e.g. Paying with $20 bill, please bring change"
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Action Footer */}
                <div className="p-4 sm:p-5 bg-white border-t border-slate-200 space-y-2 shrink-0 shadow-lg">
                  {paymentMethod === 'KHQR' ? (
                    <div className="space-y-2">
                      <div className="w-full py-3 px-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between text-xs font-bold shadow-xs">
                        <div className="flex items-center gap-2.5">
                          <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                          </span>
                          <span>
                            {secondsLeft === 0
                              ? (isKhmer ? 'QR ផុតកំណត់ — សូមបង្កើត QR ថ្មី' : 'QR Expired — Click Regenerate QR above')
                              : isKhmer
                                ? 'ស្កេនរួចប្រព័ន្ធនឹងត្រួតពិនិត្យ និងបញ្ចប់ស្វ័យប្រវត្តិ...'
                                : 'Auto-Checking: Scan with app to complete automatically...'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleManualKhqrCheck}
                          disabled={!khqrData?.md5 || isCheckingKhqr || secondsLeft === 0}
                          className="text-[11px] font-bold bg-white hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-300 text-emerald-800 disabled:opacity-50 cursor-pointer shrink-0"
                        >
                          {isCheckingKhqr ? (isKhmer ? 'កំពុងពិនិត្យ...' : 'Checking...') : (isKhmer ? 'ពិនិត្យឥឡូវ' : 'Verify Now')}
                        </button>
                      </div>

                      <div className="flex items-center justify-between px-1 text-[11px] text-slate-500">
                        <span className="flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{isKhmer ? 'ផ្ទៀងផ្ទាត់ដោយផ្ទាល់ជាមួយ National Bank of Cambodia Bakong' : 'Direct verification with NBC Bakong'}</span>
                        </span>
                      </div>
                    </div>
                  ) : paymentMethod === 'CARD' ? (
                    <>
                      <button
                        type="button"
                        onClick={handleCardPaymentSubmit}
                        className="w-full py-3.5 px-5 rounded-2xl bg-sky-600 hover:bg-sky-700 active:scale-[0.98] text-white font-black text-sm sm:text-base flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-sky-600/30"
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>
                          {isKhmer
                            ? `ទូទាត់តាមកាត • $${orderData.grandTotal.toFixed(2)}`
                            : `Pay by Card • $${orderData.grandTotal.toFixed(2)}`}
                        </span>
                      </button>

                      <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500">
                        <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
                        <span>
                          {isKhmer
                            ? 'ការទូទាត់មានសុវត្ថិភាព និងបញ្ជូនទៅ Barista ភ្លាមៗ'
                            : 'Encrypted card authorization • Instant Kitchen Display sync'}
                        </span>
                      </div>
                    </>
                  ) : (
                    /* Place Order Button for Cash on Delivery / Pay at Store */
                    <>
                      <button
                        type="button"
                        onClick={() => completeOrderInstantly(isDelivery ? 'COD' : 'PAY_AT_STORE')}
                        className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-black text-sm sm:text-base flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-emerald-600/30"
                      >
                        <Bike className="w-4 h-4" />
                        <span>
                          {isDelivery
                            ? (isKhmer
                              ? `បញ្ជាក់ការកុម្ម៉ង់ • $${orderData.grandTotal.toFixed(2)} (ទូទាត់ពេលមកដល់)`
                              : `Confirm & Place Order • $${orderData.grandTotal.toFixed(2)} (Cash on Delivery)`)
                            : (isKhmer
                              ? `បញ្ជាក់ការកុម្ម៉ង់ • $${orderData.grandTotal.toFixed(2)} (ទូទាត់នៅហាង)`
                              : `Confirm & Place Order • $${orderData.grandTotal.toFixed(2)} (Pay at Store)`)}
                        </span>
                      </button>

                      <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>
                          {isKhmer
                            ? 'ការកុម្ម៉ង់នឹងត្រូវបានបញ្ជូនទៅកាន់ Barista ក្នុងផ្ទះបាយភ្លាមៗ'
                            : 'Instant live transmission to POS register & Kitchen Display (KDS)'}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* =========================================================================
            STAGE 3: SUCCESS CONFIRMATION, INVOICE DOWNLOAD & LIVE MAP
           ========================================================================= */}
        {flowState === 'SUCCESS' && confirmedOrder && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-slate-800 bg-white animate-fade-in">
            {isDelivery && (
              <div className="grid grid-cols-3 gap-2" aria-label="Checkout progress">
                <div className="border-b-2 border-emerald-600 pb-2 text-xs font-bold text-emerald-700">
                  ✓ 1 · {isKhmer ? 'ការដឹកជញ្ជូន' : 'Delivery'}
                </div>
                <div className="border-b-2 border-emerald-600 pb-2 text-xs font-bold text-emerald-700">
                  ✓ 2 · {isKhmer ? 'ទូទាត់' : 'Payment'}
                </div>
                <div className="border-b-2 border-emerald-600 pb-2 text-xs font-black text-emerald-800">
                  ✓ 3 · {isKhmer ? 'បញ្ជាក់' : 'Confirmation'}
                </div>
              </div>
            )}
            {/* Success Heading */}
            <div className="text-center space-y-2 py-1">
              <div className="w-16 h-16 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="font-black text-lg sm:text-xl text-slate-900">
                {isKhmer ? '🎉 ការកុម្ម៉ង់បានជោគជ័យ!' : '🎉 Order Placed Successfully!'}
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {isKhmer
                  ? `ការកុម្ម៉ង់លេខ #${confirmedOrder.orderNumber} ត្រូវបានបញ្ជូនទៅកាន់ Barista ក្នុងផ្ទះបាយរួចរាល់!`
                  : `Order #${confirmedOrder.orderNumber} has been received and is being crafted by our barista!`}
              </p>
            </div>

            {/* Order & Loyalty Summary Card */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Order Number</span>
                  <span className="font-mono font-black text-emerald-700 text-sm sm:text-base">
                    #{confirmedOrder.orderNumber}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Total Paid</span>
                  <span className="font-mono font-black text-slate-900 text-base">
                    ${(confirmedOrder.total || 0).toFixed(2)}
                  </span>
                  <span className="text-[10px] text-emerald-700 font-mono block">
                    ≈ {confirmedOrder.rielTotal || Math.round((confirmedOrder.total || 0) * 4100).toLocaleString()} ៛ • {confirmedOrder.paymentMethod} ({confirmedOrder.paymentStatus || 'PAID'})
                  </span>
                </div>
              </div>

              {/* Customer & Destination */}
              <div className="text-xs space-y-1.5 text-slate-700">
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">👤 {confirmedOrder.customerName}</span>
                    <span className="text-slate-500 font-mono">({confirmedOrder.customerPhone})</span>
                  </p>
                  {confirmedOrder.orderType === 'DELIVERY' ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-1">
                      <Bike className="w-3 h-3 text-emerald-600" />
                      <span>Standard Delivery (20-30m)</span>
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                      Store Pickup
                    </span>
                  )}
                </div>
                <p className="flex items-start gap-1.5 text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                  <span>{confirmedOrder.deliveryAddress || 'Aroma Coffee Roastery BKK1'}</span>
                </p>
                {confirmedOrder.deliveryNotes && (
                  <p className="text-[10px] text-slate-500 italic pl-5">
                    Instructions: "{confirmedOrder.deliveryNotes}"
                  </p>
                )}
              </div>

              {/* Loyalty Reward Earned Badge */}
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-bold">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>{isKhmer ? 'ទទួលបានពិន្ទុ & ត្រាកាហ្វេ:' : 'Loyalty Rewards Earned:'}</span>
                </span>
                <span className="font-mono font-bold text-emerald-700 text-[11px]">
                  +{Math.max(10, Math.floor((confirmedOrder.total || 0) * 10))} Pts • +1 Coffee Stamp ☕
                </span>
              </div>
            </div>

            {/* 4-Step Fulfillment Journey */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                <span>{isKhmer ? 'ដំណាក់កាលកុម្ម៉ង់' : 'Order Journey'}</span>
                <span className="text-emerald-700 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping" />
                  <span>{isKhmer ? 'Barista កំពុងឆុង...' : 'Brewing in Kitchen'}</span>
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center text-[10px]">
                <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 mx-auto mb-1 text-emerald-600" />
                  <span className="font-bold block">1. Confirmed</span>
                </div>
                <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 animate-pulse">
                  <Coffee className="w-4 h-4 mx-auto mb-1 text-emerald-600" />
                  <span className="font-bold block">2. Brewing</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-600">
                  <Bike className="w-4 h-4 mx-auto mb-1 opacity-60 text-slate-600" />
                  <span className="font-bold block">3. Delivery</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-600">
                  <Sparkles className="w-4 h-4 mx-auto mb-1 opacity-60 text-slate-600" />
                  <span className="font-bold block">4. Enjoy</span>
                </div>
              </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="space-y-2.5 pt-1">
              <div className="pt-1 flex flex-col sm:flex-row gap-2">
                {confirmedOrder.orderType === 'DELIVERY' && onOpenLiveDeliveryMap && (
                  <button
                    type="button"
                    onClick={handleOpenLiveMap}
                    className="flex-1 py-3.5 px-4 rounded-2xl bg-amber-600 hover:bg-amber-700 active:scale-[0.98] text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-amber-600/25"
                  >
                    <Navigation className="w-4 h-4" />
                    <span>{isKhmer ? 'តាមដានផែនទីដឹកជញ្ជូនផ្ទាល់' : 'Track Live Delivery'}</span>
                  </button>
                )}

                {/* Download Official Tax Invoice */}
                <button
                  type="button"
                  onClick={handleDownloadInvoice}
                  className="flex-1 py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-emerald-600/30"
                  title="Download or Print Official Tax Invoice"
                >
                  <FileText className="w-4 h-4 text-white stroke-[2.5]" />
                  <span>{isKhmer ? 'ទាញយកវិក្កយបត្រផ្លូវការ (Download Tax Invoice)' : 'Download Official Tax Invoice'}</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                {onOpenAccountModal && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAccountModal();
                    }}
                    className="text-slate-500 hover:text-emerald-700 underline cursor-pointer py-1 font-medium"
                  >
                    {isKhmer ? 'មើលក្នុងប្រវត្តិកុម្ម៉ង់គណនីខ្ញុំ' : 'View in Account Purchase History'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onOpenInvoiceModal && confirmedOrder) {
                      onOpenInvoiceModal(confirmedOrder);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 font-bold text-xs ml-auto cursor-pointer flex items-center gap-1.5 transition shadow-xs"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{isKhmer ? 'វិក្កយបត្រ (Done & Invoice)' : 'Done & View Invoice'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
