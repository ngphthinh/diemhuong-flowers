import "server-only";
import { readZip } from "@/lib/xlsx/zip";

export interface EmbeddedWorkbookImage {
  row: number;
  column: number;
  bytes: Buffer;
  name: string;
}

function attr(tag: string, name: string): string | undefined {
  const value = new RegExp(`(?:^|\\s)${name}="([^"]*)"`).exec(tag)?.[1];
  return value?.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}

function resolveTarget(base: string, target: string): string {
  const path = target.startsWith("/") ? target.slice(1) : `${base}/${target}`;
  const parts: string[] = [];
  for (const part of path.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") parts.pop();
    else parts.push(part);
  }
  return parts.join("/");
}

function relationships(xml: string, base: string): Map<string, string> {
  const result = new Map<string, string>();
  for (const match of xml.matchAll(/<Relationship\b[^>]*?\/?\s*>/g)) {
    const id = attr(match[0], "Id");
    const target = attr(match[0], "Target");
    if (id && target) result.set(id, resolveTarget(base, target));
  }
  return result;
}

/** Extracts pictures anchored in cells from a standard Excel drawing. Rows/columns are 1-based. */
export function extractEmbeddedImages(buf: Buffer, sheetName: string): EmbeddedWorkbookImage[] {
  const files = readZip(buf);
  const workbook = files.get("xl/workbook.xml")?.toString("utf8");
  const workbookRels = files.get("xl/_rels/workbook.xml.rels")?.toString("utf8");
  if (!workbook || !workbookRels) return [];

  let sheetId: string | undefined;
  for (const match of workbook.matchAll(/<(?:\w+:)?sheet\b[^>]*\/?\s*>/g)) {
    if (attr(match[0], "name") === sheetName) {
      sheetId = /\br:id="([^"]*)"/.exec(match[0])?.[1];
      break;
    }
  }
  const sheetPath = sheetId ? relationships(workbookRels, "xl").get(sheetId) : undefined;
  if (!sheetPath) return [];
  const sheetXml = files.get(sheetPath)?.toString("utf8");
  if (!sheetXml) return [];

  const sheetDir = sheetPath.slice(0, sheetPath.lastIndexOf("/"));
  const sheetRelsPath = `${sheetDir}/_rels/${sheetPath.slice(sheetDir.length + 1)}.rels`;
  const sheetRels = files.get(sheetRelsPath)?.toString("utf8") ?? "";
  const sheetTargets = relationships(sheetRels, sheetDir);
  const drawingId = /<(?:\w+:)?drawing\b[^>]*\br:id="([^"]+)"/.exec(sheetXml)?.[1];
  const drawingPath = drawingId ? sheetTargets.get(drawingId) : undefined;
  if (!drawingPath) return [];
  const drawingXml = files.get(drawingPath)?.toString("utf8");
  if (!drawingXml) return [];

  const drawingDir = drawingPath.slice(0, drawingPath.lastIndexOf("/"));
  const drawingRelsPath = `${drawingDir}/_rels/${drawingPath.slice(drawingDir.length + 1)}.rels`;
  const drawingRels = relationships(files.get(drawingRelsPath)?.toString("utf8") ?? "", drawingDir);
  const images: EmbeddedWorkbookImage[] = [];
  for (const anchor of drawingXml.matchAll(/<(?:\w+:)?(?:twoCellAnchor|oneCellAnchor|absoluteAnchor)\b[^>]*>([\s\S]*?)<\/(?:\w+:)?(?:twoCellAnchor|oneCellAnchor|absoluteAnchor)>/g)) {
    const body = anchor[1];
    const from = /<(?:\w+:)?from\b[^>]*>([\s\S]*?)<\/(?:\w+:)?from>/.exec(body)?.[1];
    const row = from ? Number(/<(?:\w+:)?row\b[^>]*>(\d+)</.exec(from)?.[1]) : NaN;
    const column = from ? Number(/<(?:\w+:)?col\b[^>]*>(\d+)</.exec(from)?.[1]) : NaN;
    const imageId = /<(?:\w+:)?blip\b[^>]*\br:embed="([^"]+)"/.exec(body)?.[1];
    const imagePath = imageId ? drawingRels.get(imageId) : undefined;
    const bytes = imagePath ? files.get(imagePath) : undefined;
    if (!Number.isInteger(row) || !Number.isInteger(column) || !bytes) continue;
    images.push({ row: row + 1, column: column + 1, bytes, name: imagePath!.split("/").pop() ?? "image" });
  }
  return images;
}
