import { AlertCircle, ArrowLeft } from "lucide-react";
import Seo from "@/components/Seo";
import { useLocation, Navigate } from "react-router-dom";
export default function AlreadyVerified() {
  const location = useLocation();

  const alreadyVerified =
    location.state?.alreadyVerified === true;

  if (!alreadyVerified) {
    return <Navigate to="/" replace />;
  }
  return (
    <>
      <Seo title="Email Already Verified" />

      <section className="min-h-[70vh] bg-muted/40 flex items-center justify-center px-4 pt-28 pb-12">
        <div className="container-site max-w-xl w-full">

          <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">

            {/* Top Error Header */}
            <div className="bg-destructive/10 border-b border-destructive/20 px-6 py-8 md:py-10 text-center">

              <div className="flex justify-center mb-5">
                <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center">
                  <AlertCircle className="w-11 h-11 text-destructive" />
                </div>
              </div>

              <h1 className="text-2xl md:text-3xl font-bold text-foreground">
                Email Already Verified
              </h1>

              <p className="text-muted-foreground mt-3 text-sm">
                This verification link has already been used.
              </p>

            </div>

            {/* Content */}
            <div className="px-6 py-8 md:px-8 md:py-9">

              {/* Warning Box */}
              <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4">
                <div className="flex items-start gap-3">

                  <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />

                  <div>
                    <p className="font-semibold text-foreground text-sm">
                      Verification Already Completed
                    </p>

                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                      Your email address has already been verified.
                      You do not need to verify it again.
                    </p>
                  </div>

                </div>
              </div>

              {/* Information */}
              <div className="mt-6 text-center">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  If you have already submitted your authorization,
                  no further action is required.
                </p>
              </div>

              {/* Button */}
              {/* <div className="flex justify-center mt-7">
                <button
                  onClick={() => navigate("/signature")}
                  className="
                    inline-flex
                    items-center
                    gap-2
                    px-5
                    py-3
                    rounded-xl
                    bg-primary
                    text-primary-foreground
                    font-semibold
                    text-sm
                    hover:bg-primary/90
                    transition-all
                    shadow-sm
                  "
                >
                  <ArrowLeft className="w-4 h-4" />
                  Submit Another Authorization
                </button>
              </div> */}

            </div>

            {/* Footer */}
            <div className="border-t border-border bg-muted/30 px-6 py-4 text-center">
              <p className="text-xs text-muted-foreground">
                If you believe this message is incorrect, please contact
                our support team.
              </p>
            </div>

          </div>

        </div>
      </section>
    </>
  );
}