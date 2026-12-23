import React from "react";
import { CheckCircle, ArrowRight } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import favIcon from "../../public/favicon.ico";
import Seo from "./Seo";
const ThankYouPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const type = location.state?.type || "travel";

  const inquiryType =
    type === "Flight"
      ? "Flight"
      : type === "Hotel"
      ? "Hotel"
      : type === "flight_hotel"
      ? "flight and hotel"
      : "travel";

  return (
    <>
    <Seo
      title="Thank You | Vayubooking"
      description="Thank you for your inquiry. Our travel experts will contact you shortly."
    />
      <div className="min-h-screen bg-gradient-to-br from-sky-50 to-white flex items-center justify-center mt-10 px-4 py-5">
        <div className="w-full max-w-3xl bg-white shadow-2xl rounded-3xl overflow-hidden border border-gray-100">
          
          {/* Top Banner */}
          <div className="bg-gradient-to-r from-sky-600 to-blue-700 p-8 text-white text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle className="w-20 h-20 text-green-300" />
            </div>

            <h1 className="text-4xl font-bold mb-4">
              Thank You for Your Inquiry!
            </h1>

            <p className="text-lg text-blue-100 mb-3">
              Your {inquiryType} search request has been submitted successfully.
            </p>

            <p className="text-base text-blue-100 leading-relaxed">
              One of our sales representatives will contact you shortly using
              the contact information you provided to discuss the best available{" "}
              {inquiryType} options and exclusive deals tailored to your needs.
            </p>
          </div>

          {/* Content */}
          <div className="p-8">
            <div className="bg-sky-50 border border-sky-100 rounded-2xl p-6 text-center mb-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                What Happens Next?
              </h3>

              <p className="text-gray-600">
                Our travel experts are reviewing your request and will get back
                to you soon with personalized recommendations and competitive
                pricing.
              </p>
            </div>

            {/* CTA */}
            <div className="flex justify-center">
              <button
                onClick={() => navigate("/")}
                className="bg-sky-600 hover:bg-sky-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2"
              >
                Back to Home
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 border-t px-6 py-4 flex items-center justify-center gap-2 text-sm text-gray-500">
            <span>Thank you for choosing vayubooking.com</span>

            <img
              className="w-6 h-6 object-contain"
              src={favIcon}
              alt="Vayu Travels"
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default ThankYouPage;