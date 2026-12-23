import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Seo from "@/components/Seo";
import {
  CheckCircle,
  Download,
  Mail,
  Phone,
  CreditCard,
  MapPin,
  FileText,
  Shield,
  XCircle,
} from "lucide-react";

import {
  generateAuthorizationPdf,
  type PdfFormData,
} from "@/lib/pdfGenerator";

import {
  site_setting,
  signature_verify_api,
  send_signature_email,
  signature_forms,
  save_signature,
} from "@/api/Index";

import Swal from "sweetalert2";

interface Submission {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  card_number_full: string;
  notes: string;
  status: string;
  terms_agreed: boolean;
  currency: string;
  card_type: string;
  total_amount: string;
  card_number_last4: string;
  cvv: string;
  exp_month: string;
  exp_year: string;
  reservation_number: string;
  reference_number: string;
  transaction_ref_id: string;
  signature_image: string;
  ip_address: string;
  device_info: string;
  browser_info: string;
  checksum: string;
  signed_at: string;
  submitted_at: string;
}

export default function SignatureSuccess() {
  const navigate = useNavigate();
  const location = useLocation();

  const [data, setData] = useState<Submission | null>(null);

  const [isDownloadingPdf, setIsDownloadingPdf] =
    useState(false);

  const [isVerifying, setIsVerifying] =
    useState(false);

  /*
   * IMPORTANT:
   * This prevents the success page from appearing
   * when verification fails.
   */
  const [verificationFailed, setVerificationFailed] =
    useState(false);

  const [verificationStep, setVerificationStep] =
    useState("Verifying authorization form...");

  // ============================================================
  // CHECK VPN / IP
  // ============================================================

  const checkVpn = async () => {
    try {
      let ip = "";

      const ipServices = [
        {
          url: "https://api.ipify.org?format=json",
          extract: (d: any) => d.ip,
        },
        {
          url: "https://api.seeip.org/jsonip",
          extract: (d: any) => d.ip,
        },
        {
          url: "https://ipapi.co/json/",
          extract: (d: any) => d.ip,
        },
      ];

      for (const svc of ipServices) {
        try {
          const response = await fetch(svc.url);

          if (!response.ok) {
            continue;
          }

          const data = await response.json();

          ip = svc.extract(data);

          if (ip) {
            break;
          }
        } catch (e) {
          console.log("Service failed:", svc.url);
        }
      }

      if (!ip) {
        throw new Error(
          "Unable to detect the IP address."
        );
      }

      const infoResponse = await fetch(
        `https://crm.vayubooking.com/api/ip_info.php?ip=${ip}`
      );

      const info = await infoResponse.json();

      const result = info[ip];

      if (!result || !result.detections) {
        throw new Error(
          "Unable to verify IP security information."
        );
      }

      const isVpn =
        result.detections.vpn ||
        result.detections.proxy ||
        result.detections.tor ||
        result.detections.hosting ||
        result.detections.anonymous;

      const vpnData = {
        ip: ip,
        vpn: result.detections.vpn,
        proxy: result.detections.proxy,
        tor: result.detections.tor,
        hosting: result.detections.hosting,
        anonymous: result.detections.anonymous,
        isVpn: isVpn,
        loading: false,
      };

      return vpnData;
    } catch (error) {
      console.error(error);

      return {
        ip: "",
        vpn: false,
        proxy: false,
        tor: false,
        hosting: false,
        anonymous: false,
        isVpn: false,
        loading: false,
      };
    }
  };

  // ============================================================
  // VERIFY EMAIL
  // ============================================================

  const verifyEmail = async (token: string) => {
    setIsVerifying(true);
    setVerificationFailed(false);
    setVerificationStep(
      "Verifying authorization form..."
    );

    try {
      const verifyRes = await fetch(
        signature_verify_api,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ token }),
        }
      );

      const verifyResult = await verifyRes.json();

      // ========================================================
      // ALREADY VERIFIED
      // ========================================================

      if (verifyResult.alreadyVerified === true) {
        navigate(
          "/signature/already-verified",
          {
            state: {
              alreadyVerified: true,
            },
            replace: true,
          }
        );

        return;
      }

      // ========================================================
      // VERIFICATION FAILED
      // ========================================================

      if (!verifyResult.success) {
        setIsVerifying(false);
        setVerificationFailed(true);

        Swal.fire({
          icon: "error",
          title: "Verification Failed",
          text:
            verifyResult.message ||
            "Form not found",
          confirmButtonText: "OK",
        });

        return;
      }

      const d = verifyResult.data;

      console.log(d);

      // ========================================================
      // CHECK IP / VPN
      // ========================================================

      setVerificationStep(
        "Checking security information..."
      );

      const vpnResult = await checkVpn();

      const authIp = vpnResult?.ip || "";

      // ========================================================
      // UPDATE AUTH IP
      // ========================================================

      setVerificationStep(
        "Updating authorization details..."
      );

      const updateRes = await fetch(
        `${signature_forms}/${d.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: "verified",
            auth_ip: authIp,
          }),
        }
      );

      const updateResult =
        await updateRes.json();

      // ========================================================
      // SAVE TO CRM
      // ========================================================

      try {
        await fetch(save_signature, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: d.reference_number,
            name: d.name,
            email: d.email,
            phone: d.phone,
            auth_ip: authIp,
            address: d.address,
            city: d.city,
            state: d.state,
            zip_code: d.zip_code,
            currency: d.currency,
            card_type: d.card_type,
            total_amount: Number(d.total_amount),
            card_number_last4:d.card_number_last4,
            card_number_full:"************" +d.card_number_last4,
            cvv: "***",
            exp_month: d.exp_month,
            exp_year: d.exp_year,
            reservation_number:d.reservation_number,
            reference_number:d.reference_number,
            transaction_ref_id:d.transaction_ref_id,
            notes: d.notes,            
            vpnInformation: vpnResult,
            status: d.status,
            created_at: d.signed_at,
            signed_at: d.signed_at,
            signature_image:
              d.signature_image,
            terms_agreed:
              d.terms_agreed,
            ip_address: d.ip_address,
            device_info: d.device_info,
            browser_info:
              d.browser_info,
            checksum: d.checksum,
          }),
        });
      } catch (err) {
        console.error(
          "CRM ERROR:",
          err
        );
      }

      if (!updateResult.success) {
        console.error(
          "Failed to update auth_ip:",
          updateResult
        );
      }

      // ========================================================
      // SETTINGS
      // ========================================================

      setVerificationStep(
        "Preparing authorization certificate..."
      );

      const settingsRes =
        await fetch(site_setting);

      const settingsJson =
        await settingsRes.json();

      const s: Record<
        string,
        string
      > = {};

      settingsJson.data?.forEach(
        (r: any) => {
          if (r.value) {
            s[r.key] = r.value;
          }
        }
      );

      // ========================================================
      // LOGO
      // ========================================================

      let logoDataUrl = "";

      if (s.site_logo) {
        try {
          const resp = await fetch(
            s.site_logo
          );

          const blob =
            await resp.blob();

          logoDataUrl =
            await new Promise<string>(
              (resolve) => {
                const reader =
                  new FileReader();

                reader.onloadend = () =>
                  resolve(
                    reader.result as string
                  );

                reader.readAsDataURL(
                  blob
                );
              }
            );
        } catch {}
      }

      // ========================================================
      // TIMEZONE
      // ========================================================

      let timezone = "UTC";

      try {
        const geoRes =
          await fetch(
            `https://ipwho.is/${d.ip_address}`
          );

        const geo =
          await geoRes.json();

        timezone =
          geo?.timezone?.id ||
          "UTC";
      } catch {}

      // ========================================================
      // PDF DATA
      // ========================================================

      const pdfData: PdfFormData = {
        id: d.reference_number,
        name: d.name,
        email: d.email,
        phone: d.phone,
        address: d.address,
        city: d.city,
        state: d.state,
        zip_code: d.zip_code,
        currency: d.currency,
        card_type: d.card_type,
        total_amount: Number(
          d.total_amount
        ),
        card_number_last4:
          d.card_number_last4,
        card_number_full:
          d.card_number_full,
        cvv: d.cvv,
        exp_month: d.exp_month,
        exp_year: d.exp_year,
        reservation_number:
          d.reservation_number,
        reference_number:
          d.reference_number,
        transaction_ref_id:
          d.transaction_ref_id,
        notes: d.notes,
        vpnInformation: vpnResult,
        status: d.status,
        created_at: d.signed_at,
        signed_at: d.signed_at,
        signature_image:
          d.signature_image,
        terms_agreed:
          d.terms_agreed,
        ip_address: d.ip_address,
        device_info: d.device_info,
        browser_info:
          d.browser_info,
        checksum: d.checksum,
      };

      const company = {
        name:
          s.site_name ||
          "Vayubooking LLC",
        address:
          s.company_address || "",
        email:
          s.support_email || "",
        phone:
          s.support_phone || "",
        logoDataUrl,
        timezone,
      };

      // ========================================================
      // GENERATE PDF
      // ========================================================

      setVerificationStep(
        "Generating authorization certificate..."
      );

      const customerPdf =
        await generateAuthorizationPdf(
          pdfData,
          company,
          false,
          true
        );

      const adminPdf =
        await generateAuthorizationPdf(
          pdfData,
          company,
          true,
          true
        );

      // ========================================================
      // SEND EMAIL
      // ========================================================

      setVerificationStep(
        "Sending authorization confirmation..."
      );

      const submitRes =
        await fetch(
          send_signature_email,
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              ...d,
              pdfData,
              customer_pdf_base64:
                customerPdf,
              admin_pdf_base64:
                adminPdf,
            }),
          }
        );

      const submitResult =
        await submitRes.json();

      // ========================================================
      // SUBMISSION FAILED
      // ========================================================

      if (!submitResult.success) {
        setIsVerifying(false);
        setVerificationFailed(true);

        Swal.fire({
          icon: "error",
          title: "Submission Failed",
          text:
            submitResult.message ||
            "Authorization submission failed.",
          confirmButtonText: "OK",
        });

        return;
      }

      // ========================================================
      // DELETE TEMPORARY FORM
      // ========================================================

      setVerificationStep(
        "Cleaning up temporary authorization data..."
      );

      try {
        const deleteRes =
          await fetch(
            `${signature_forms}/${d.id}`,
            {
              method: "DELETE",
              headers: {
                "Content-Type":
                  "application/json",
              },
            }
          );

        const deleteResult =
          await deleteRes.json();

        if (
          !deleteRes.ok ||
          !deleteResult.success
        ) {
          console.error(
            "Temporary authorization deletion failed:",
            deleteResult
          );
        } else {
          console.log(
            "Temporary authorization form deleted successfully:",
            d.id
          );
        }
      } catch (deleteError) {
        console.error(
          "Temporary authorization deletion error:",
          deleteError
        );
      }

      // ========================================================
      // KEEP DATA FOR SUCCESS PAGE
      // ========================================================

      setData(d);

      setVerificationStep(
        "Authorization verified successfully."
      );

      // ========================================================
      // SHOW SUCCESS PAGE
      // ========================================================

      setTimeout(() => {
        setIsVerifying(false);
        setVerificationFailed(false);
      }, 1000);

    } catch (err) {
      console.error(err);

      setIsVerifying(false);
      setVerificationFailed(true);

      Swal.fire({
        icon: "error",
        title: "Verification Failed",
        text:
          "We could not complete the authorization verification.",
        confirmButtonText: "OK",
      });
    }
  };

  // ============================================================
  // GET TOKEN
  // ============================================================

  useEffect(() => {
    const params =
      new URLSearchParams(
        location.search
      );

    const token =
      params.get("token");

    if (!token) {
      navigate("/", {
        replace: true,
      });

      return;
    }

    verifyEmail(token);
  }, []);

  // ============================================================
  // DOWNLOAD PDF
  // ============================================================

  const handleDownloadPdf =
    async () => {
      if (
        !data ||
        isDownloadingPdf
      ) {
        return;
      }

      setIsDownloadingPdf(true);

      try {
        const d = data;

        console.log(
          d,
          "data"
        );

        const res =
          await fetch(site_setting);

        const json =
          await res.json();

        const vpnResult =
          await checkVpn();

        const s: Record<
          string,
          string
        > = {};

        json.data?.forEach(
          (r: any) => {
            if (r.value) {
              s[r.key] = r.value;
            }
          }
        );

        let logoDataUrl = "";

        if (s.site_logo) {
          const resp =
            await fetch(
              s.site_logo
            );

          const blob =
            await resp.blob();

          logoDataUrl =
            await new Promise<string>(
              (resolve) => {
                const reader =
                  new FileReader();

                reader.onloadend =
                  () =>
                    resolve(
                      reader.result as string
                    );

                reader.readAsDataURL(
                  blob
                );
              }
            );
        }

        let timezone = "UTC";

        try {
          const geoRes =
            await fetch(
              `https://ipwho.is/${d.ip_address}`
            );

          const geo =
            await geoRes.json();

          timezone =
            geo?.timezone?.id ||
            "UTC";
        } catch {}

        const pdfData: PdfFormData = {
          id: d.reference_number,
          name: d.name,
          email: d.email,
          phone: d.phone,
          address: d.address,
          city: d.city,
          state: d.state,
          zip_code: d.zip_code,
          currency: d.currency,
          card_type: d.card_type,
          total_amount: Number(
            d.total_amount
          ),
          card_number_last4:
            d.card_number_last4,
          card_number_full:
            d.card_number_full,
          vpnInformation: vpnResult,
          cvv: d.cvv,
          exp_month: d.exp_month,
          exp_year: d.exp_year,
          reservation_number:
            d.reservation_number,
          reference_number:
            d.reference_number,
          transaction_ref_id:
            d.transaction_ref_id,
          notes: d.notes,
          status: d.status,
          created_at:
            d.signed_at,
          signed_at:
            d.signed_at,
          signature_image:
            d.signature_image,
          terms_agreed:
            d.terms_agreed,
          ip_address:
            d.ip_address,
          device_info:
            d.device_info,
          browser_info:
            d.browser_info,
          checksum:
            d.checksum,
        };

        await generateAuthorizationPdf(
          pdfData,
          {
            name:
              s.site_name ||
              "Vayubooking LLC",
            address:
              s.company_address ||
              "",
            email:
              s.support_email ||
              "",
            phone:
              s.support_phone ||
              "",
            logoDataUrl,
            timezone,
          }
        );

      } catch (error) {
        console.error(
          "PDF generation failed:",
          error
        );
      } finally {
        setIsDownloadingPdf(
          false
        );
      }
    };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <>
      {/* ========================================================
          VERIFYING
      ======================================================== */}

      {isVerifying ? (
        <section className="min-h-screen flex items-center justify-center bg-muted/40 px-4">

          <div className="w-full max-w-md">

            <div className="bg-card border border-border rounded-2xl shadow-xl p-8 text-center">

              {/* Animated Icon */}

              <div className="relative mx-auto mb-6 w-24 h-24">

                <div className="absolute inset-0 rounded-full border-4 border-primary/20" />

                <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />

                <div className="absolute inset-0 flex items-center justify-center">

                  <Shield className="w-9 h-9 text-primary" />

                </div>

              </div>

              {/* Title */}

              <h2 className="text-xl font-bold text-foreground">
                Verifying Authorization
              </h2>

              {/* Current step */}

              <p className="mt-3 text-sm text-muted-foreground min-h-[40px]">
                {verificationStep}
              </p>

              {/* Loading dots */}

              <div className="mt-5 flex justify-center items-center gap-2">

                <span className="w-2.5 h-2.5 rounded-full bg-primary animate-bounce" />

                <span
                  className="w-2.5 h-2.5 rounded-full bg-primary animate-bounce"
                  style={{
                    animationDelay:
                      "150ms",
                  }}
                />

                <span
                  className="w-2.5 h-2.5 rounded-full bg-primary animate-bounce"
                  style={{
                    animationDelay:
                      "300ms",
                  }}
                />

              </div>

              {/* Security */}

              <div className="mt-7 pt-5 border-t border-border">

                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">

                  <Shield className="w-4 h-4 text-primary" />

                  <span>
                    Secure verification in progress
                  </span>

                </div>

              </div>

            </div>

          </div>

        </section>

      ) : verificationFailed ? (

        /* ======================================================
           VERIFICATION FAILED
        ====================================================== */

        <section className="min-h-screen flex items-center justify-center bg-muted/40 px-4 py-10">

          <div className="w-full max-w-md">

            <div className="bg-card border border-border rounded-2xl shadow-xl p-8 text-center">

              {/* Failed Icon */}

              <div className="mx-auto w-24 h-24 rounded-full bg-red-100 flex items-center justify-center">

                <XCircle className="w-14 h-14 text-red-500" />

              </div>

              {/* Title */}

              <h1 className="mt-6 text-2xl md:text-3xl font-bold text-foreground">
                Verification Failed
              </h1>

              {/* Message */}

              <p className="mt-4 text-sm md:text-base text-muted-foreground leading-6">
                The verification link is invalid,
                expired, or the authorization form
                is no longer available.
              </p>

              {/* Information */}

              <div className="mt-6 rounded-xl bg-red-50 border border-red-100 px-5 py-4">

                <p className="text-sm text-red-700">

                  Please request a new authorization
                  form and complete the verification
                  process again.

                </p>

              </div>

              {/* New Authorization */}

              <button
                onClick={() =>
                  navigate(
                    "/signature",
                    {
                      replace: true,
                    }
                  )
                }
                className="mt-7 w-full px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all shadow-sm"
              >
                Submit New Authorization
              </button>

              {/* Home */}

              <button
                onClick={() =>
                  navigate("/", {
                    replace: true,
                  })
                }
                className="mt-3 w-full px-6 py-3 rounded-xl border border-border text-foreground font-semibold text-sm hover:bg-muted transition-all"
              >
                Go to Homepage
              </button>

            </div>

          </div>

        </section>

      ) : (

        /* ======================================================
           SUCCESS PAGE
        ====================================================== */

        <>
          <Seo
            title="Authorization Confirmed | Vayubooking"
            description="Your credit card authorization has been submitted successfully."
          />

          {/* Hero */}

          <section className="bg-brand-gradient pt-28 pb-10">

            <div className="container-site text-center">

              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-4">

                <CheckCircle className="w-9 h-9 text-white" />

              </div>

              <h1 className="font-display text-3xl md:text-4xl font-bold text-white mb-2">
                Email Verification Completed Successfully ✓✓
              </h1>

            </div>

          </section>

          {/* Main card */}

          <section className="section-pad bg-muted/40">

            <div className="container-site max-w-3xl">

              <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">

                {/* Info banner */}

                <div className="bg-primary/10 border-l-4 border-primary px-6 py-5">

                  <p className="text-foreground/90 text-sm leading-relaxed">

                    Your credit card authorization form
                    has been submitted and secured with
                    a digital signature. A professional PDF
                    with barcode verification is ready for
                    download.

                  </p>

                </div>

                {/* Body */}

                <div className="px-6 py-6 space-y-4">

                  <p className="text-sm text-foreground/80 flex items-start gap-2">

                    <Shield className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />

                    <span>
                      Your authorization is secured with
                      SHA-256 checksum and barcode
                      verification for tamper detection.
                    </span>

                  </p>

                  <p className="text-sm text-foreground/80 flex items-start gap-2">

                    <Mail className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />

                    <span>
                      Check your email for confirmation.
                      Our team will process your
                      authorization shortly.
                    </span>

                  </p>

                  {/* Summary */}

                  <div className="mt-6 rounded-xl bg-muted border border-border overflow-hidden">

                    <div className="px-4 py-3 border-b border-border bg-primary/5 flex items-center gap-2">

                      <FileText className="w-4 h-4 text-primary" />

                      <span className="text-sm font-semibold text-foreground">
                        Authorization Summary
                      </span>

                    </div>

                    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">

                      {[
                        {
                          icon: CreditCard,
                          label: "Card Holder",
                          value:
                            data?.name,
                        },
                        {
                          icon: Mail,
                          label: "Email",
                          value:
                            data?.email,
                        },
                        {
                          icon: Phone,
                          label: "Phone",
                          value:
                            data?.phone,
                        },
                        {
                          icon: CreditCard,
                          label: "Card",
                          value:
                            data?.card_type &&
                            data.card_number_last4
                              ? `${data.card_type} ****${data.card_number_last4}`
                              : "",
                        },
                        {
                          icon: MapPin,
                          label: "Amount",
                          value:
                            data?.currency &&
                            data.total_amount
                              ? `${data.currency} ${data.total_amount}`
                              : "",
                        },
                        {
                          icon: FileText,
                          label: "Reference",
                          value:
                            data?.reference_number,
                        },
                        {
                          icon: FileText,
                          label: "Reservation",
                          value:
                            data?.reservation_number,
                        },
                        {
                          icon: Shield,
                          label: "Checksum",
                          value:
                            data?.checksum
                              ? data.checksum.slice(
                                  0,
                                  16
                                ) + "..."
                              : "",
                        },
                      ].map(
                        ({
                          icon: Icon,
                          label,
                          value,
                        }) => (
                          <div
                            key={label}
                            className="flex items-start gap-2"
                          >

                            <Icon className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />

                            <div>

                              <span className="text-muted-foreground text-xs">
                                {label}
                              </span>

                              <p className="font-medium text-foreground text-xs mt-0.5">
                                {value ||
                                  "—"}
                              </p>

                            </div>

                          </div>
                        )
                      )}

                    </div>

                    {/* Signature */}

                    {data?.signature_image && (
                      <div className="border-t border-border px-4 py-3">

                        <p className="text-xs text-muted-foreground mb-2 font-medium">
                          Digital Signature
                        </p>

                        <img
                          src={
                            data.signature_image
                          }
                          alt="Signature"
                          className="h-14 object-contain rounded border border-border bg-white p-1"
                        />

                      </div>
                    )}

                  </div>

                  {/* Submitted */}

                  {data?.submitted_at && (
                    <p className="text-xs text-muted-foreground">

                      📅 Submitted on:{" "}

                      <span className="font-medium text-foreground">
                        {data.submitted_at}
                      </span>

                    </p>
                  )}

                  {/* Sign off */}

                  <div className="pt-2">

                    <p className="font-bold text-foreground">
                      Thank you,
                    </p>

                    <p className="text-foreground/70 text-sm mb-5">
                      Team Vayubooking
                    </p>

                    {/* Download PDF */}

                    <button
                      onClick={
                        handleDownloadPdf
                      }
                      disabled={
                        isDownloadingPdf
                      }
                      className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 hover:shadow-lg transition-all duration-200 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                    >

                      {isDownloadingPdf ? (
                        <>
                          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />

                          Generating PDF...
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4" />

                          Download Authorization PDF (3 Pages)
                        </>
                      )}

                    </button>

                  </div>

                </div>

              </div>

              {/* Back */}

              <div className="text-center mt-8">

                <button
                  onClick={() =>
                    navigate(
                      "/signature"
                    )
                  }
                  className="text-sm text-primary underline hover:text-primary/80"
                >
                  ← Submit Another Authorization
                </button>

              </div>

            </div>

          </section>
        </>

      )}

    </>
  );
}