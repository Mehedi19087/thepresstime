import { useState } from "react";

const formatNumber = new Intl.NumberFormat("bn-BD", { maximumFractionDigits: 2 });

function formatFileSize(bytes) {
  if (bytes >= 1024 ** 2) return `${formatNumber.format(bytes / 1024 ** 2)} MB`;
  if (bytes >= 1024) return `${formatNumber.format(bytes / 1024)} KB`;
  return `${formatNumber.format(bytes)} বাইট`;
}

export default function UploadImagePreview({ src, file, className }) {
  const [dimensions, setDimensions] = useState("");

  return (
    <>
      <img
        src={src}
        alt="ছবির প্রিভিউ"
        className={className}
        onLoad={({ currentTarget }) => {
          const { naturalWidth, naturalHeight } = currentTarget;
          if (naturalWidth && naturalHeight) {
            setDimensions(`${formatNumber.format(naturalWidth)} × ${formatNumber.format(naturalHeight)} পিক্সেল`);
          }
        }}
      />
      <div className="px-2 py-1.5 text-xs text-neutral-700" role="status">
        {[dimensions, file && formatFileSize(file.size)].filter(Boolean).join(" · ")}
      </div>
    </>
  );
}
