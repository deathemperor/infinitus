import { describe, expect, it } from "vite-plus/test";
import {
  autoSettleDaysField,
  type AutoSettleDaysField,
  commitAutoSettleDaysField,
  editAutoSettleDaysField,
  resolveDesktopUpdateTrackRow,
  syncAutoSettleDaysField,
} from "./SettingsPanels.logic";

describe("resolveDesktopUpdateTrackRow", () => {
  it("offers an Infinitus build its Release and Nightly tracks, and never upstream's (#1042)", () => {
    const row = resolveDesktopUpdateTrackRow("infinitus");

    expect(row.label).toBe("Release");
    expect(row.switchable).toBe(true);
    expect(row.options.map((option) => option.value)).toEqual(["infinitus", "infinitus-nightly"]);
    expect(resolveDesktopUpdateTrackRow("infinitus-nightly")).toMatchObject({
      label: "Nightly",
      switchable: true,
      options: row.options,
    });
  });

  it("offers no switch before the desktop bridge reports a track", () => {
    const row = resolveDesktopUpdateTrackRow(null);

    expect(row.switchable).toBe(false);
    expect(row.label).not.toBe("Stable");
  });

  it("keeps upstream's two switchable tracks", () => {
    expect(resolveDesktopUpdateTrackRow("latest")).toMatchObject({
      label: "Stable",
      switchable: true,
    });
    expect(resolveDesktopUpdateTrackRow("nightly")).toMatchObject({
      label: "Nightly",
      switchable: true,
    });
    expect(resolveDesktopUpdateTrackRow("latest").options.map((option) => option.value)).toEqual([
      "latest",
      "nightly",
    ]);
  });
});

describe("auto-settle days field", () => {
  const type = (field: AutoSettleDaysField, ...drafts: string[]) =>
    drafts.reduce(editAutoSettleDaysField, field);

  it("saves only the finished edit, never a value typed on the way", () => {
    const typed = type(autoSettleDaysField(14), "1", "", "3", "30");
    expect(typed.pending).toBeNull();

    const committed = commitAutoSettleDaysField(typed);
    expect(committed.submit).toBe(30);
    expect(commitAutoSettleDaysField(committed.field).submit).toBeNull();

    const confirmed = syncAutoSettleDaysField(committed.field, 30);
    expect(confirmed).toMatchObject({ saved: 30, draft: "30", pending: null });
  });

  it.each(["0", "91"])("restores the saved value for %j", (draft) => {
    const committed = commitAutoSettleDaysField(type(autoSettleDaysField(14), draft));
    expect(committed.submit).toBeNull();
    expect(committed.field.draft).toBe("14");
  });
});
