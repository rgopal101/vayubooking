import { beforeEach, describe, expect, it, vi } from "vitest";
import { logAuditEvent } from "@/lib/auditLogger";

describe("logAuditEvent", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("sends the real form and event details instead of sample data", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ json: async () => ({}) })
      .mockResolvedValueOnce({ json: async () => ({ success: true }) });
    vi.stubGlobal("fetch", fetchMock);

    await logAuditEvent("document_signed", "A signer signed the document", {
      formId: "form-42",
      referenceNumber: "REF-42",
      ip: "127.0.0.1",
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const request = fetchMock.mock.calls[1][1];
    const body = JSON.parse(request.body);
    expect(body).toMatchObject({
      signature_form_id: "form-42",
      reference_number: "REF-42",
      event_type: "document_signed",
      event_description: "A signer signed the document",
      ip_address: "127.0.0.1",
    });
  });
});
