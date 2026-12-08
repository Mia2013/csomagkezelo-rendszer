import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import StatusTimeline from "../../src/components/StatusTimeline";

const step = (name) => within(screen.getByText(name).closest("li"));

describe("StatusTimeline", () => {
  it("kiszállítás alatt lévő csomagnál a kiszállítás lépése kap dátumot", () => {
    render(
      <StatusTimeline
        result={{
          status: "OutForDelivery",
          history: [
            { status: "PreBooked", changedAt: "2026-12-07T08:00:00Z" },
            { status: "AtWarehouse", changedAt: "2026-12-08T09:00:00Z" },
            { status: "OutForDelivery", changedAt: "2026-12-09T10:00:00Z" },
          ],
        }}
      />,
    );

    expect(step("Kiszállítás alatt").getByText("12. 09. 11:00")).toBeInTheDocument();
    expect(step("Kézbesítve").queryByText(/\d{2}\. \d{2}\./)).not.toBeInTheDocument();
  });

  it("előjegyzett csomagnál csak az első lépésnek van dátuma", () => {
    render(
      <StatusTimeline
        result={{
          status: "PreBooked",
          history: [{ status: "PreBooked", changedAt: "2026-12-10T10:00:00Z" }],
        }}
      />,
    );

    expect(step("Előjegyezve").getByText("12. 10. 11:00")).toBeInTheDocument();
    expect(screen.getAllByText(/\d{2}\. \d{2}\. \d{2}:\d{2}/)).toHaveLength(1);
  });
});
