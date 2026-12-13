import { homepageDefaults } from "@mirai-gikai/shared/homepage/content";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SiteAppearanceProvider } from "@/features/site-appearance/client/components/site-appearance-provider";
import { toSiteAppearance } from "@/features/site-appearance/shared/to-site-appearance";
import {
  DEFAULT_PHOTO_URL,
  PhotoBackground,
  type PhotoVariant,
} from "./photo-background";

describe("PhotoBackground", () => {
  it.each([
    "scenery",
    "contain",
    "contain-strong",
    "banner",
    "full",
  ] as const satisfies PhotoVariant[])("renders %s only as a subdued decorative background", (variant) => {
    const html = renderToStaticMarkup(<PhotoBackground variant={variant} />);
    expect(html).toContain(encodeURIComponent(DEFAULT_PHOTO_URL));
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('alt=""');
    expect(html).toContain("pointer-events-none");
    expect(html).toContain('loading="lazy"');
  });

  it("uses the admin-provided image instead of the placeholder", () => {
    const html = renderToStaticMarkup(
      <PhotoBackground imageUrl="/img/custom.webp" />
    );
    expect(html).toContain(encodeURIComponent("/img/custom.webp"));
    expect(html).not.toContain(encodeURIComponent(DEFAULT_PHOTO_URL));
  });

  it("keeps the entire contain-strong photo visible without cropping", () => {
    const html = renderToStaticMarkup(
      <PhotoBackground variant="contain-strong" />
    );
    expect(html).toContain("object-contain object-right opacity-40");
    expect(html).not.toContain("object-cover");
  });

  it("fills the banner frame on mobile and its right half on desktop", () => {
    const html = renderToStaticMarkup(
      <PhotoBackground variant="banner" tone="pink" />
    );
    expect(html).toContain("absolute inset-y-0 right-0 w-full sm:w-1/2");
    expect(html).toContain("object-cover object-right-top opacity-40");
    expect(html).not.toContain("object-contain");
    expect(html).not.toContain("w-2/3");
  });

  it("fills the whole frame with the full variant", () => {
    const html = renderToStaticMarkup(<PhotoBackground variant="full" />);
    expect(html).toContain("object-cover object-center opacity-20");
    expect(html).toContain('class="absolute inset-0"');
    expect(html).toContain('sizes="(max-width: 1024px) 100vw, 1000px"');
    expect(html).not.toContain("w-2/3");
  });

  it("uses brand tokens for listing headers without changing the default background", () => {
    const pink = renderToStaticMarkup(
      <PhotoBackground variant="full" tone="pink" />
    );
    expect(pink).toContain("from-brand-light to-brand-accent");
    expect(pink).toContain("from-brand-light to-brand-light/10");
    const original = renderToStaticMarkup(<PhotoBackground />);
    expect(original).toContain("bg-white");
    expect(original).not.toContain("brand");
  });

  it("fills the pink frame on mobile and keeps contain photos whole on desktop", () => {
    const html = renderToStaticMarkup(
      <PhotoBackground variant="contain" tone="pink" />
    );
    expect(html).toContain("absolute inset-y-0 right-0 w-full sm:w-1/2");
    expect(html).toContain(
      "object-cover object-center opacity-20 sm:object-contain sm:object-right"
    );
    expect(html).toContain("(max-width: 639px) 100vw");
    expect(html).toContain("from-brand-light to-brand-accent");
  });

  it("prefers per-page header image over common pageHeaderImage and falls back when unset", () => {
    const appearance = toSiteAppearance({
      ...homepageDefaults,
      pageHeaderImage: "https://example.com/common-header.webp",
      billsHeaderImage: "https://example.com/bills-header.webp",
    });

    const billsHtml = renderToStaticMarkup(
      <SiteAppearanceProvider value={appearance}>
        <PhotoBackground page="bills" />
      </SiteAppearanceProvider>
    );
    expect(billsHtml).toContain('src="https://example.com/bills-header.webp"');
    expect(billsHtml).not.toContain("https://example.com/common-header.webp");

    const topicsHtml = renderToStaticMarkup(
      <SiteAppearanceProvider value={appearance}>
        <PhotoBackground page="topics" />
      </SiteAppearanceProvider>
    );
    expect(topicsHtml).toContain(
      'src="https://example.com/common-header.webp"'
    );

    const explicitHtml = renderToStaticMarkup(
      <SiteAppearanceProvider value={appearance}>
        <PhotoBackground page="bills" imageUrl="/img/override.webp" />
      </SiteAppearanceProvider>
    );
    expect(explicitHtml).toContain(encodeURIComponent("/img/override.webp"));
    expect(explicitHtml).not.toContain("https://example.com/bills-header.webp");
  });
});
