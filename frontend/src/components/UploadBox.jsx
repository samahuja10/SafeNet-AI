import { useRef, useState } from "react";

export default function UploadBox({ label, onFileChange, accept }) {
  const inputRef = useRef(null);
  const [fileName, setFileName] = useState("");

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleChange = (e) => {
    const file = e.target.files?.[0] || null;

    if (file) {
      setFileName(file.name);
    } else {
      setFileName("");
    }

    onFileChange(file);
  };

  return (
    <div
      className="glass cursor-pointer rounded-2xl border border-dashed border-white/20 p-6 text-center transition-all duration-300 hover:border-blue-400 hover:bg-white/5"
      onClick={handleClick}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        style={{ display: "none" }}
      />

      <div className="flex flex-col items-center justify-center gap-2">
        <p className="text-lg font-semibold text-white">{label}</p>

        <p className="text-sm text-slate-400">
          Click to upload or replace file
        </p>

        {fileName && (
          <p className="mt-2 text-sm font-medium text-emerald-400 break-all">
            {fileName}
          </p>
        )}
      </div>
    </div>
  );
}