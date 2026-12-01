import type { MediaValue, PortableTextBlock } from "emdash";

export interface ProjectPicture {
	image: MediaValue;
	caption?: string | null;
}

function record(value: unknown): Record<string, unknown> | undefined {
	return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
}

function text(value: unknown): string | undefined {
	return typeof value === "string" && value.trim() ? value : undefined;
}

function size(value: unknown): number | undefined {
	return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined;
}

function picture(value: unknown): ProjectPicture | undefined {
	const block = record(value);
	const asset = record(block?.asset);
	if (!block || !asset || block.link) return;
	const id = text(asset._ref) ?? text(asset.id) ?? "";
	const src = text(asset.url) ?? text(asset.src);
	if (!id && !src) return;
	const provider = text(asset.provider) ?? (src && !src.includes("/_emdash/api/media/file/") ? "external" : "local");
	return {
		image: {
			id, src, provider,
			meta: record(asset.meta),
			alt: text(block.alt) ?? text(asset.alt),
			width: size(block.width) ?? size(asset.width),
			height: size(block.height) ?? size(asset.height),
		},
		caption: text(block.caption) ?? text(asset.caption),
	};
}

function blockPictures(block: PortableTextBlock): ProjectPicture[] {
	if (block._type === "image") {
		const media = picture(block);
		return media ? [media] : [];
	}
	if (block._type === "gallery" && Array.isArray(block.images)) {
		const items = block.images.map(picture);
		return items.every((item) => item !== undefined) ? items : [];
	}
	return [];
}

/** A set of images appended to the story goes into the project gallery. */
export function splitProjectPictures(content: PortableTextBlock[]) {
	let end = content.length;
	const groups: ProjectPicture[][] = [];
	while (end > 0) {
		const photos = blockPictures(content[end - 1]);
		if (!photos.length) break;
		groups.push(photos);
		end--;
	}
	return { story: content.slice(0, end), pictures: groups.reverse().flat() };
}
