import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { OfferEditor, type OfferData } from "./OfferEditor";
import { offers } from "@/api/Index";
export default function EditOffer() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [offer, setOffer] = useState<OfferData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
     const fetchOffer = async () => {
      try {
        const res = await fetch(`${offers}/${id}`);
        const data = await res.json();

        if (!res.ok) throw new Error(data.message);

        setOffer(data.data);

      } catch (err) {
        Swal.fire({
          icon: "error",
          title: "Offer not found",
        });
        navigate("/control/offers");
      }

      setLoading(false);
    };

    if (id) fetchOffer();
  }, [id]);

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;
  }

  return <OfferEditor offerToEdit={offer} onDone={() => navigate("/control/offers")} />;
}
