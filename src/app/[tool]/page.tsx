import type { JSX } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortalFitWorkspace } from "@/components/PortalFitWorkspace/PortalFitWorkspace";
import {
  PRESET_PAGES,
  getPresetPageBySlug,
  getPresetPageMetadata,
} from "@/lib/seo";

export function generateStaticParams(): Array<{ tool: string }> {
  return PRESET_PAGES.map((page) => ({ tool: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tool: string }>;
}): Promise<Metadata> {
  const { tool } = await params;
  const config = getPresetPageBySlug(tool);
  if (!config) return {};
  return getPresetPageMetadata(config);
}

export default async function PresetToolPage({
  params,
}: {
  params: Promise<{ tool: string }>;
}): Promise<JSX.Element> {
  const { tool } = await params;
  const config = getPresetPageBySlug(tool);
  if (!config) {
    notFound();
  }

  return (
    <PortalFitWorkspace
      initialPresetId={config.presetId}
      activeSlug={config.slug}
      heading={config.h1}
      subheading={config.subtitle}
    />
  );
}
