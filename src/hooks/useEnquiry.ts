import { useState } from "react";
import { toast } from "@/hooks/use-toast";
import { enquiries,save_enquiries, } from "@/api/Index";
type EnquiryType = "flight" | "holiday" | "visa" | "hotel" | "contact";

interface EnquiryData {
  type: EnquiryType;
  name: string;
  email: string;
  phone?: string | '';
  subject?: string | '';
  message?: string | '';
  trip_type?: string | '';
  from_city?: string | '';
  to_city?: string | '';
  departure_date?: string | '';
  return_date?: string | '';
  adults?: number | '';
  children?: number | '';
  infants?: number | '';
  cabin_class?: string | '';
  destination?: string | '';
  travel_date?: string | '';
  num_travelers?: number | '';
  nationality?: string | '';
  city?: string | '';
  check_in?: string | '';
  check_out?: string | '';
  guests?: number | '';
}

export function useEnquirySubmit() {
  const [loading, setLoading] = useState(false);

  const submit = async (data: EnquiryData) => {
    setLoading(true);

    try {
      // ✅ Save enquiry
      const res1 = await fetch(enquiries, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      // ✅ Read API response
      const json = await res1.json();

      // ✅ Show backend message
      if (!res1.ok) {
        throw new Error(json.message || json.error || "Something went wrong");
      }

      // ✅ Send CRM / Email


        const res2 = await fetch(save_enquiries, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      // ✅ Read API response
      const json2 = await res2.json(); 
      // ✅ Show backend message
      if (!res2.ok) {
        throw new Error(json2.message || json2.error || "Something went wrong");
      }
 
 
      // ✅ Success toast
      toast({
        title: json.message || "Enquiry submitted successfully!",
        description: "Our team will contact you within 24 hours.",
      });

      return true;

    } catch (err: any) {
      console.error("Enquiry Error:", err);

      // ✅ Error toast from API
      toast({
        title: err.message || "Submission failed",
        description: "Please try again later.",
        variant: "destructive",
      });

      return false;

    } finally {
      setLoading(false);
    }
  };

  return { submit, loading };
}
