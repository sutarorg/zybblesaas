import { ASPECT_RATIOS } from "@/content/platforms";
import { Container } from "@/components/ui/Section";

/**
 * The quiet icon row between pricing and FAQ.
 *
 * The reference design uses this slot for a "Post to" strip of social
 * platform logos. Zybble does not publish to platforms — it exports files —
 * and third-party marks are not ours to display, so the row carries the same
 * reassurance in Zybble's own terms: the four aspect ratios every clip can be
 * exported in. The data comes from `ASPECT_RATIOS`, the same list the export
 * panel mock and the platform pages use, so the row cannot drift from them.
 */
export function ExportFormats() {
  return (
    <section aria-label="Export formats" className="pb-4 lg:pb-10">
      <Container>
        <div className="flex flex-wrap items-center justify-center gap-x-9 gap-y-4">
          <p className="text-[0.875rem] font-semibold uppercase leading-none tracking-[0.12em] text-body">
            Export in
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-x-9 gap-y-4">
            {ASPECT_RATIOS.map((item) => (
              <li key={item.ratio} className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="block h-6 rounded-[0.25rem] border-2 border-ink"
                  style={{ aspectRatio: item.value }}
                />
                <span className="text-[1.1875rem] font-medium leading-none text-ink">
                  {item.ratio}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
