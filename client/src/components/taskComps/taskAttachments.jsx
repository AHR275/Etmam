import { useRef, useState } from "react";
import {
  Paperclip,
  Upload,
  FileText,
  FileImage,
  File,
  Trash2,
  Loader2,
  FileSpreadsheet,
  FileArchive,
} from "lucide-react";

function formatFileSize(bytes) {
  if (bytes == null || Number.isNaN(Number(bytes))) return "";
  const num = Number(bytes);

  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  if (num < 1024 * 1024 * 1024) return `${(num / (1024 * 1024)).toFixed(1)} MB`;

  return `${(num / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

function getFileIcon(file) {
  const mime = file?.mime_type || "";
  const name = (file?.file_name || "").toLowerCase();

  if (mime.startsWith("image/")) {
    return <FileImage className="w-6 h-6" />;
  }

  if (
    mime.includes("pdf") ||
    mime.includes("text") ||
    name.endsWith(".pdf") ||
    name.endsWith(".txt") ||
    name.endsWith(".doc") ||
    name.endsWith(".docx")
  ) {
    return <FileText className="w-6 h-6" />;
  }

  if (
    mime.includes("sheet") ||
    name.endsWith(".xls") ||
    name.endsWith(".xlsx") ||
    name.endsWith(".csv")
  ) {
    return <FileSpreadsheet className="w-6 h-6" />;
  }

  if (
    mime.includes("zip") ||
    mime.includes("rar") ||
    name.endsWith(".zip") ||
    name.endsWith(".rar")
  ) {
    return <FileArchive className="w-6 h-6" />;
  }

  return <File className="w-6 h-6" />;
}

function getFileTypeLabel(file) {
  const mime = file?.mime_type || "";
  const name = (file?.file_name || "").toLowerCase();

  if (mime.startsWith("image/")) return "Image";
  if (mime.includes("pdf") || name.endsWith(".pdf")) return "PDF";
  if (name.endsWith(".doc") || name.endsWith(".docx")) return "Document";
  if (name.endsWith(".ppt") || name.endsWith(".pptx")) return "Presentation";
  if (name.endsWith(".xls") || name.endsWith(".xlsx") || name.endsWith(".csv")) return "Spreadsheet";
  if (name.endsWith(".txt")) return "Text";
  return "File";
}

export default function TaskAttachments({
  attachments = [],
  handleAttachFileToTask,
  onRemoveFile,
  disabled = false,
  uploading = false,
  allowMultiple = false,
  taskId, 
  
  emptyText = "No attached files yet.",
}) {
  const inputRef = useRef(null);
  const [localUploading, setLocalUploading] = useState(false);

  const isBusy = uploading || localUploading;

  async function onFileChange(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length || !handleAttachFileToTask) return;

    try {
      setLocalUploading(true);

      if (allowMultiple) {
        for (const file of files) {
          await handleAttachFileToTask(taskId, file);
        }
      } else {
        await handleAttachFileToTask(taskId,files[0]);
      }
    } catch (error) {
      console.error("Attach file failed:", error);
    } finally {
      setLocalUploading(false);
      e.target.value = "";
    }
  }

  function openPicker() {
    if (disabled || isBusy) return;
    inputRef.current?.click();
  }

  return (
    <div className="mb-4 border-y border-border py-3 flex flex-col justify-between">
 

      {!attachments.length ? (
        <div className="py-3 text-sm text-muted-foreground h-[200px]">
          {emptyText}
        </div>
      ) : (
        <div className=" overflow-hidden overflow-y-auto h-[200px]">
          {attachments.map((file, index) => {
            const fileId =  file.id;
            const fileName = file.file_name || "Unnamed file";
            const fileSize = formatFileSize(file.file_size);
            const typeLabel = getFileTypeLabel(file);
            const fileURL= file.public_url;

            return (
              <div
                key={fileId}
                className={`flex items-start justify-between gap-3 py-1 ${
                  index !== attachments.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div className="   items-center justify-center rounded-lg  text-primary0">
                    {getFileIcon(file)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      onClick={()=>{open(fileURL)}}
                      className="text-sm m-0 text-foreground break-words"
                      title={fileName}
                    >
                      {fileName}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span>{typeLabel}</span>
                      {fileSize ? <span>• {fileSize}</span> : null}
                    </div>
                  </div>
                </div>

                {onRemoveFile ? (
                  <button
                    type="button"
                    onClick={() => onRemoveFile(fileId)}
                    className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-2 transition-colors"
                    aria-label={`Remove ${fileName}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      <div className="w-full">
        <button
          type="button"
          onClick={openPicker}
          disabled={disabled || isBusy}
          className="flex flex-row justify-center items-center gap-1 w-[80%] mx-auto text-xs px-3 py-2 bg-[var(--primary0)] text-[var(--primary0-foreground)] rounded-2 hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isBusy ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Upload className="w-4 h-4" />
          )}
          <span className="text-sm my-auto">
            {isBusy ? "Uploading..." : "Upload File"}
          </span>
        </button>

        <input
          ref={inputRef}
          type="file"
          className="hidden"
          multiple={allowMultiple}
          onChange={onFileChange}
          disabled={disabled || isBusy}
        />
      </div>
    </div>
  );
}