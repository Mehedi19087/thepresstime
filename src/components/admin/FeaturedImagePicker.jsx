import { useId } from "react";
import { ImagePlus } from "lucide-react";
import { FEATURED_IMAGE_SIZE } from "@/lib/news-config.js";
import { toBanglaDigits } from "@/lib/news-format.js";

export const MAX_IMAGE_SIZE = 8 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function FeaturedImagePicker({ onSelect }) {
  const id = useId();
  const { width, height } = FEATURED_IMAGE_SIZE;

  return (
    <label className="flex cursor-pointer flex-col items-center rounded-lg border-2 border-dashed border-neutral-300 bg-neutral-50/50 p-6 text-center transition-colors hover:border-neutral-400 hover:bg-neutral-50 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-teal-700">
      <ImagePlus aria-hidden="true" className="mb-2 h-8 w-8 text-neutral-400" />
      <span id={`${id}-label`} className="text-sm font-medium text-neutral-700">ফিচার ছবি নির্বাচন করুন</span>
      <span id={`${id}-hint`} className="mt-1 text-xs text-neutral-700">
        <strong className="block">প্রস্তাবিত মাপ {toBanglaDigits(width)} × {toBanglaDigits(height)} পিক্সেল</strong>
        সর্বোচ্চ {toBanglaDigits(MAX_IMAGE_SIZE / (1024 * 1024))} MB (JPG, PNG, WebP)
      </span>
      <input
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        onChange={(event) => onSelect(event.target.files?.[0])}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-hint`}
        className="sr-only"
      />
    </label>
  );
}
