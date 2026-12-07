import { useEffect, useState } from "react";
import { Eye, X } from "lucide-react";

const MAX_FILE_SIZE = 1024 * 1024; // 1 MB

const FileDropzone = ({ name, label, value, onChange, accept = "image/*", error }: any) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [sizeError, setSizeError] = useState<string | null>(null);

  const isPdf =
    (value instanceof File && value.type === "application/pdf") ||
    (typeof value === "string" && value.endsWith(".pdf"));

  useEffect(() => {
    if (value && typeof value === "string") {
      setPreview(value);
    } else if (value instanceof File) {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(value);
    } else {
      setPreview(null);
    }
  }, [value]);

  const validateFile = (file: File) => {
    if (file.size > MAX_FILE_SIZE) {
      setSizeError("File size must be 1 MB or less");
      return false;
    }
    setSizeError(null);
    return true;
  };


  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);


    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      if (!validateFile(files[0])) return;
      onChange({ target: { name, value: files[0] } });
      setSizeError(null);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;

    if (files && files.length > 0) {
      if (!validateFile(files[0])) {
        e.target.value = "";
        return;
      }
      onChange({ target: { name, value: files[0] } });
      setSizeError(null);
    }
  };

  const removeFile = () => {
    onChange({ target: { name, value: null } });
    setPreview(null);
    setSizeError(null);
  };

  return (
    <>
      <div className="relative w-full">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>

        <div
          className={`relative border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors ${isDragOver
            ? "border-[#A81411] bg-[#FCEAEA]"
            : error
              ? "border-red-500"
              : "border-gray-300 hover:border-[#A81411]"
            }`}
          onDrop={handleDrop}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onClick={() => document.getElementById(`file-${name}`)?.click()}
        >
          {/* 👁 Eye Icon */}
          {preview && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsPreviewOpen(true);
              }}
              className="absolute top-2 right-2 bg-[#A81411] text-white p-2 rounded-full shadow hover:opacity-90"
            >
              <Eye size={16} />
            </button>
          )}

          {preview ? (
            <div className="flex flex-col items-center">
              {!isPdf ? (
                <img
                  src={preview}
                  alt={label}
                  className="w-20 h-20 object-cover rounded border mb-2"
                />
              ) : (
                <div className="w-20 h-20 bg-gray-100 rounded flex items-center justify-center mb-2">
                  <span className="text-2xl">📄</span>
                </div>
              )}

              <p className="text-sm text-gray-600">
                Click to change or drag new file
              </p>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeFile();
                }}
                className="mt-2 text-red-600 hover:text-red-800 text-sm"
              >
                Remove
              </button>
            </div>
          ) : (
            <div className="py-8">
              <div className="text-4xl mb-2">📁</div>
              <p className="text-gray-600">Drop file here or click to browse</p>
              <p className="text-sm text-gray-500 mt-1">
                Max size: 1 MB ({accept.includes("image") ? "Images" : "Documents"})
              </p>
            </div>
          )}
        </div>

        {/* ❌ Error Message */}
        {(error || sizeError) && (
          <p className="text-red-600 text-sm mt-1">
            {error || sizeError}
          </p>
        )}



        <input
          id={`file-${name}`}
          type="file"
          accept={accept}
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* 🔍 Preview Modal */}
      {isPreviewOpen && preview && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="relative bg-white rounded-2xl p-4 w-[90%] max-w-3xl shadow-xl">
            <button
              onClick={() => setIsPreviewOpen(false)}
              className="absolute top-3 right-3 bg-red-600 text-white rounded-full p-2 hover:bg-red-700"
            >
              <X size={16} />
            </button>

            {!isPdf ? (
              <img
                src={preview}
                alt="Preview"
                className="max-h-[75vh] mx-auto rounded-lg"
              />
            ) : (
              <iframe
                src={preview}
                title="PDF Preview"
                className="w-full h-[75vh] rounded-lg border"
              />
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default FileDropzone;
