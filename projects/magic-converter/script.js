// State Management
let appData = [];

// DOM Elements
const fileInput = document.getElementById("fileInput");
const dropZone = document.getElementById("dropZone");
const imageList = document.getElementById("imageList");
const emptyState = document.getElementById("emptyState");
const controls = document.getElementById("controls");
const imageCount = document.getElementById("imageCount");
const actionFooter = document.getElementById("actionFooter");

// Modal Elements
const loadingModal = document.getElementById("loadingModal");

// Event Listeners
fileInput.addEventListener("change", handleFiles);

// Drag and Drop Logic
dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("border-indigo-500", "bg-indigo-100");
});

dropZone.addEventListener("dragleave", () => {
  dropZone.classList.remove("border-indigo-500", "bg-indigo-100");
});

dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("border-indigo-500", "bg-indigo-100");
  processFiles(e.dataTransfer.files);
});

// Main File Processing
function handleFiles(e) {
  processFiles(e.target.files);
  fileInput.value = "";
}

async function processFiles(files) {
  if (!files.length) return;

  showLoading("Memproses gambar...");
  const fileArray = Array.from(files);

  await new Promise((r) => setTimeout(r, 500));

  let invalidFilesCount = 0; // Variabel baru untuk menghitung file yang salah

  const newItems = await Promise.all(
    fileArray.map(async (file) => {
      // Jika bukan gambar, tambahkan ke hitungan ditolak dan lewati
      if (!file.type.startsWith("image/")) {
        invalidFilesCount++;
        return null;
      }

      let defaultCaption = file.name;
      try {
        defaultCaption =
          file.name.substring(0, file.name.lastIndexOf(".")) || file.name;
      } catch (e) {
        console.error("Error parsing filename", e);
      }

      const dataUrl = await readFileAsDataURL(file);

      return {
        id: Date.now() + Math.random(),
        caption: defaultCaption,
        dataUrl: dataUrl,
      };
    }),
  );

  appData = [...appData, ...newItems.filter((item) => item !== null)];

  renderUI();
  hideLoading();

  // Memunculkan info peringatan jika ada file yang bukan gambar
  if (invalidFilesCount > 0) {
    setTimeout(() => {
      showInfo(
        `${invalidFilesCount} file ditolak karena formatnya bukan gambar.`,
      );
    }, 300);
  }
}

// Helper: Read file
function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Render UI
function renderUI() {
  imageList.innerHTML = "";

  if (appData.length === 0) {
    emptyState.style.display = "flex";
    controls.classList.add("hidden");
    actionFooter.classList.remove("translate-y-0");
    actionFooter.classList.add("translate-y-full");
  } else {
    emptyState.style.display = "none";
    controls.classList.remove("hidden");
    imageCount.textContent = appData.length;
    actionFooter.classList.remove("translate-y-full");
    actionFooter.classList.add("translate-y-0");

    appData.forEach((item, index) => {
      const card = document.createElement("div");
      card.className =
        "bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col hover:shadow-md transition-shadow";

      card.innerHTML = `
                  <div class="aspect-square-container bg-gray-100 relative group border-b border-gray-100">
                      <img src="${item.dataUrl}" class="aspect-square-content w-full h-full object-cover">
                      <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300"></div>
                      <button onclick="removeImage(${index})" class="absolute top-2 right-2 bg-white text-red-500 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-sm hover:bg-red-50" title="Hapus">
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                              <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
                          </svg>
                      </button>
                  </div>
                  <div class="p-3 flex-1 flex flex-col bg-gray-50">
                      <label class="text-xs text-gray-500 mb-1 font-semibold uppercase tracking-wider">Keterangan</label>
                      <textarea 
                          oninput="updateCaption(${index}, this.value)" 
                          class="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none resize-none flex-1 transition-shadow" 
                          rows="2"
                          placeholder="Keterangan gambar...">${item.caption}</textarea>
                  </div>
              `;
      imageList.appendChild(card);
    });
  }
}

window.updateCaption = (index, value) => {
  appData[index].caption = value;
};

window.removeImage = (index) => {
  appData.splice(index, 1);
  renderUI();
};

// --- POPUP / MODAL MANAGEMENT ---

window.openModal = (modalId) => {
  const modal = document.getElementById(modalId);
  modal.classList.remove("hidden");
  animateModalOpen(modal);
};

window.showAppInfo = () => {
  openModal("appInfoModal");
};

function showLoading(text) {
  document.getElementById("loadingText").textContent = text;
  loadingModal.classList.remove("hidden");
}

function hideLoading() {
  loadingModal.classList.add("hidden");
}

function showInfo(text) {
  document.getElementById("infoText").textContent = text;
  openModal("infoModal");
}

function animateModalOpen(modalEl) {
  const modalPanel = modalEl.querySelector(".relative");
  if (modalPanel) {
    modalPanel.classList.add("modal-enter");
    requestAnimationFrame(() => {
      modalPanel.classList.remove("modal-enter");
      modalPanel.classList.add("modal-enter-active");
    });
  }
}

window.closeModal = (modalId) => {
  const modal = document.getElementById(modalId);
  modal.classList.add("hidden");
};

window.confirmDelete = () => {
  appData = [];
  renderUI();
  closeModal("deleteModal");
  showInfo("Semua foto berhasil dihapus");
};

// --- EXPORT TO Word ---
window.generateWord = async () => {
  showLoading("Menyiapkan file Word...");

  // Jeda sebentar agar animasi loading sempat muncul
  await new Promise((r) => setTimeout(r, 100));

  try {
    const {
      Document,
      Packer,
      Paragraph,
      Table,
      TableRow,
      TableCell,
      ImageRun,
      WidthType,
      BorderStyle,
      AlignmentType,
      VerticalAlign,
    } = docx;

    const tableRowsPromises = appData.map(async (item) => {
      const imageResponse = await fetch(item.dataUrl);
      const imageBuffer = await imageResponse.arrayBuffer();

      return new TableRow({
        children: [
          new TableCell({
            width: { size: 40, type: WidthType.PERCENTAGE },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new ImageRun({
                    data: imageBuffer,
                    transformation: {
                      width: 150,
                      height: 150,
                    },
                  }),
                ],
              }),
            ],
            verticalAlign: VerticalAlign.CENTER,
            shading: { fill: "FFFFFF" },
            margins: { top: 100, bottom: 100, left: 100, right: 100 },
          }),
          new TableCell({
            width: { size: 60, type: WidthType.PERCENTAGE },
            children: [
              new Paragraph({
                text: item.caption,
                alignment: AlignmentType.LEFT,
              }),
            ],
            verticalAlign: VerticalAlign.CENTER,
            shading: { fill: "FAFAFA" },
            margins: { left: 200, right: 100 },
          }),
        ],
      });
    });

    const tableRows = await Promise.all(tableRowsPromises);

    tableRows.unshift(
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                text: "FOTO",
                isBold: true,
                alignment: AlignmentType.CENTER,
                color: "FFFFFF",
              }),
            ],
            shading: { fill: "4F46E5" },
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 100, bottom: 100 },
          }),
          new TableCell({
            children: [
              new Paragraph({
                text: "KETERANGAN",
                isBold: true,
                alignment: AlignmentType.CENTER,
                color: "FFFFFF",
              }),
            ],
            shading: { fill: "4F46E5" },
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 100, bottom: 100 },
          }),
        ],
        tableHeader: true,
      }),
    );

    const doc = new Document({
      sections: [
        {
          properties: {},
          children: [
            new Paragraph({
              text: "Laporan Dokumentasi Foto",
              heading: "Heading1",
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 },
            }),
            new Paragraph({
              text: `Tanggal: ${new Date().toLocaleDateString("id-ID", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}`,
              spacing: { after: 400 },
              alignment: AlignmentType.CENTER,
              color: "666666",
            }),
            new Table({
              rows: tableRows,
              width: { size: 100, type: WidthType.PERCENTAGE },
              borders: {
                top: {
                  style: BorderStyle.SINGLE,
                  size: 2,
                  color: "E5E7EB",
                },
                bottom: {
                  style: BorderStyle.SINGLE,
                  size: 2,
                  color: "E5E7EB",
                },
                left: {
                  style: BorderStyle.SINGLE,
                  size: 2,
                  color: "E5E7EB",
                },
                right: {
                  style: BorderStyle.SINGLE,
                  size: 2,
                  color: "E5E7EB",
                },
                insideHorizontal: {
                  style: BorderStyle.SINGLE,
                  size: 2,
                  color: "E5E7EB",
                },
                insideVertical: {
                  style: BorderStyle.SINGLE,
                  size: 2,
                  color: "E5E7EB",
                },
              },
            }),
          ],
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `Laporan_Dokumentasi_${Date.now()}.docx`);

    hideLoading();
    showInfo("File Word berhasil diunduh!");
  } catch (error) {
    console.error("Word Export Error:", error);
    hideLoading();
    showInfo("Gagal membuat Word. Terjadi kesalahan.");
  }
};

// --- EXPORT TO EXCEL ---
window.generateExcel = async () => {
  showLoading("Menyiapkan file Excel...");

  await new Promise((r) => setTimeout(r, 100));

  try {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Laporan Foto");

    sheet.columns = [
      {
        header: "No",
        key: "no",
        width: 8,
        style: { alignment: { horizontal: "center" } },
      },
      { header: "Foto", key: "img", width: 25 },
      { header: "Keterangan", key: "desc", width: 60 },
    ];

    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
    headerRow.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF4F46E5" },
    };
    headerRow.alignment = { vertical: "middle", horizontal: "center" };
    headerRow.height = 30;

    for (let i = 0; i < appData.length; i++) {
      const item = appData[i];
      const rowIndex = i + 2;
      const row = sheet.getRow(rowIndex);

      row.getCell("no").value = i + 1;
      row.getCell("desc").value = item.caption;

      row.height = 135;
      row.alignment = { vertical: "middle", wrapText: true };
      row.getCell("desc").alignment = {
        vertical: "middle",
        horizontal: "left",
        wrapText: true,
        indent: 1,
      };

      const base64Data = item.dataUrl.split(",")[1];
      const imageId = workbook.addImage({
        base64: base64Data,
        extension: "png",
      });

      sheet.addImage(imageId, {
        tl: {
          col: 1,
          row: rowIndex - 1,
          nativeColOff: 10,
          nativeRowOff: 10,
        },
        br: {
          col: 2,
          row: rowIndex,
          nativeColOff: -10,
          nativeRowOff: -10,
        },
        editAs: "oneCell",
      });
    }

    sheet.eachRow((row, rowNumber) => {
      row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
        cell.border = {
          top: { style: "thin", color: { argb: "FFD1D5DB" } },
          left: { style: "thin", color: { argb: "FFD1D5DB" } },
          bottom: { style: "thin", color: { argb: "FFD1D5DB" } },
          right: { style: "thin", color: { argb: "FFD1D5DB" } },
        };
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, `Laporan_Dokumentasi_${Date.now()}.xlsx`);

    hideLoading();
    showInfo("File Excel berhasil diunduh!");
  } catch (error) {
    console.error(error);
    hideLoading();
    showInfo("Gagal membuat Excel.");
  }
};

// ==========================================
// --- FITUR BARU: MAGIC CONVERTER LOGIC ---
// ==========================================

let currentTool = "image-doc";
let pdfData = [];

// Fungsi Pindah Tab Navigasi
window.switchTool = (toolId) => {
  currentTool = toolId;

  // Reset Tab Styling
  document.querySelectorAll("#tabContainer button").forEach((btn) => {
    btn.className =
      "px-4 py-2 rounded-lg text-gray-500 hover:bg-gray-100 font-medium text-sm transition";
  });

  // Set Active Tab Styling
  const activeBtn = document.getElementById(`tab-${toolId}`);
  activeBtn.className =
    "px-4 py-2 rounded-lg bg-indigo-100 text-indigo-700 font-bold text-sm transition";

  // Hide All Tools
  document.getElementById("tool-image-doc").classList.add("hidden");
  document.getElementById("tool-pdf-merge").classList.add("hidden");
  document.getElementById("tool-ppt-tools").classList.add("hidden");

  // Show Active Tool
  document.getElementById(`tool-${toolId}`).classList.remove("hidden");

  // Atur Tampilan Footer
  updateFooterVisibility();
};

function updateFooterVisibility() {
  const btnGroupImage = document.getElementById("btnGroupImage");
  const btnMergePdf = document.getElementById("btnMergePdf");

  btnGroupImage.classList.add("hidden");
  btnMergePdf.classList.add("hidden");

  if (currentTool === "image-doc" && appData.length > 0) {
    actionFooter.classList.remove("translate-y-full");
    actionFooter.classList.add("translate-y-0");
    btnGroupImage.classList.remove("hidden");
    btnGroupImage.classList.add("flex");
  } else if (currentTool === "pdf-merge" && pdfData.length > 0) {
    actionFooter.classList.remove("translate-y-full");
    actionFooter.classList.add("translate-y-0");
    btnMergePdf.classList.remove("hidden");
  } else {
    actionFooter.classList.add("translate-y-full");
    actionFooter.classList.remove("translate-y-0");
  }
}

// --- LOGIKA MERGE PDF ---

window.handlePdfFiles = (e) => {
  const files = Array.from(e.target.files);
  if (!files.length) return;

  let invalidFilesCount = 0;

  files.forEach((file) => {
    // Validasi apakah file adalah PDF
    if (
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf")
    ) {
      pdfData.push(file);
    } else {
      invalidFilesCount++;
    }
  });

  e.target.value = "";
  renderPdfUI();

  // Memunculkan peringatan jika ada file selain PDF yang masuk
  if (invalidFilesCount > 0) {
    setTimeout(() => {
      showInfo(`${invalidFilesCount} file ditolak karena formatnya bukan PDF.`);
    }, 300);
  }
};

function renderPdfUI() {
  const pdfList = document.getElementById("pdfList");
  pdfList.innerHTML = "";

  pdfData.forEach((file, index) => {
    const el = document.createElement("div");
    el.className =
      "flex justify-between items-center bg-gray-50 p-4 border rounded-lg";
    el.innerHTML = `
      <div class="flex items-center gap-3 truncate">
        <span class="bg-red-100 text-red-600 font-bold px-3 py-1 rounded">PDF</span>
        <span class="truncate text-sm font-medium">${file.name}</span>
      </div>
      <button onclick="removePdf(${index})" class="text-red-500 hover:text-red-700 bg-red-50 p-2 rounded-full">Hapus</button>
    `;
    pdfList.appendChild(el);
  });

  updateFooterVisibility();
}

window.removePdf = (index) => {
  pdfData.splice(index, 1);
  renderPdfUI();
};

window.processMergePdf = async () => {
  if (pdfData.length < 2) {
    showInfo("Minimal butuh 2 file PDF untuk disatukan.");
    return;
  }

  showLoading("Menyatukan PDF...");

  try {
    const { PDFDocument } = PDFLib;
    const mergedPdf = await PDFDocument.create();

    for (const file of pdfData) {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await PDFDocument.load(arrayBuffer);
      const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      copiedPages.forEach((page) => mergedPdf.addPage(page));
    }

    const mergedPdfFile = await mergedPdf.save();
    const blob = new Blob([mergedPdfFile], { type: "application/pdf" });
    saveAs(blob, `Merged_Magic_${Date.now()}.pdf`);

    hideLoading();
    showInfo("PDF Berhasil disatukan!");
  } catch (error) {
    console.error(error);
    hideLoading();
    showInfo("Gagal menyatukan PDF. Pastikan file tidak diproteksi password.");
  }
};

// --- FITUR APPS SCRIPT: ALAT PPT ---

// GANTI URL DI BAWAH INI DENGAN URL WEB APP YANG ANDA DAPATKAN DARI GOOGLE
const GAS_URL =
  "https://script.google.com/macros/s/AKfycbyGtAqskph4T208eBWuB8t8pdpJqvTz8WeJd3gqJry5NPtJpv8oGU_R1cGlhg-TQ80fTQ/exec";

// ==========================================
// --- LOGIKA ALAT PPT & KONFIRMASI MERGE ---
// ==========================================

let pendingActionFiles = [];
let pendingActionType = "";

// Fungsi untuk memunculkan Popup Konfirmasi
function showMergeConfirmModal(files, type) {
  pendingActionFiles = files;
  pendingActionType = type;

  const listContainer = document.getElementById("confirmMergeFileList");
  listContainer.innerHTML = files
    .map((f, i) => `<div class="truncate"><b>${i + 1}.</b> ${f.name}</div>`)
    .join("");

  openModal("confirmMergeModal");
}

// Fungsi eksekusi tombol "Ya, Satukan!" pada Popup
window.executePendingMergeAction = () => {
  closeModal("confirmMergeModal");
  if (pendingActionType === "PPT_TO_PDF") {
    processPptToPdf(pendingActionFiles);
  } else if (pendingActionType === "PDF_TO_PPT") {
    processPdfToPpt(pendingActionFiles);
  }
};

window.triggerPptFeature = (featureName) => {
  if (featureName === "PPT ke PDF") {
    let input = document.createElement("input");
    input.type = "file";
    input.multiple = true; // SEKARANG MENDUKUNG MULTIPLE
    input.accept = ".ppt, .pptx";
    input.onchange = async (e) => {
      let files = Array.from(e.target.files);
      let validFiles = [];
      let invalidFilesCount = 0;

      files.forEach((f) => {
        if (
          f.name.toLowerCase().endsWith(".ppt") ||
          f.name.toLowerCase().endsWith(".pptx")
        ) {
          if (f.size > 10 * 1024 * 1024)
            invalidFilesCount++; // Maksimal 10MB per file
          else validFiles.push(f);
        } else {
          invalidFilesCount++;
        }
      });

      if (invalidFilesCount > 0)
        setTimeout(
          () =>
            showInfo(
              `${invalidFilesCount} file ditolak (Bukan PPT atau ukuran > 10MB).`,
            ),
          300,
        );

      if (validFiles.length === 1) processPptToPdf(validFiles);
      else if (validFiles.length > 1)
        showMergeConfirmModal(validFiles, "PPT_TO_PDF");
    };
    input.click();
  } else if (featureName === "Merge PPT") {
    let input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    input.accept = ".ppt, .pptx";
    input.onchange = async (e) => {
      let files = Array.from(e.target.files);
      let validFiles = [];
      let invalidFilesCount = 0;

      files.forEach((f) => {
        if (
          f.name.toLowerCase().endsWith(".ppt") ||
          f.name.toLowerCase().endsWith(".pptx")
        )
          validFiles.push(f);
        else invalidFilesCount++;
      });

      if (invalidFilesCount > 0)
        setTimeout(
          () =>
            showInfo(
              `${invalidFilesCount} file ditolak karena format tidak valid.`,
            ),
          300,
        );

      if (validFiles.length > 0) {
        if (validFiles.length < 2)
          setTimeout(
            () => showInfo("Pilih minimal 2 file presentasi yang valid."),
            invalidFilesCount > 0 ? 2500 : 300,
          );
        else processMergePpt(validFiles);
      }
    };
    input.click();
  } else if (featureName === "PDF ke PPT") {
    let input = document.createElement("input");
    input.type = "file";
    input.multiple = true; // SEKARANG MENDUKUNG MULTIPLE
    input.accept = ".pdf";
    input.onchange = async (e) => {
      let files = Array.from(e.target.files);
      let validFiles = [];
      let invalidFilesCount = 0;

      files.forEach((f) => {
        if (
          f.type === "application/pdf" ||
          f.name.toLowerCase().endsWith(".pdf")
        )
          validFiles.push(f);
        else invalidFilesCount++;
      });

      if (invalidFilesCount > 0)
        setTimeout(
          () =>
            showInfo(
              `${invalidFilesCount} file ditolak karena formatnya bukan PDF.`,
            ),
          300,
        );

      if (validFiles.length === 1) processPdfToPpt(validFiles);
      else if (validFiles.length > 1)
        showMergeConfirmModal(validFiles, "PDF_TO_PPT");
    };
    input.click();
  }
};

// Fungsi Bantuan Drag & Drop Alat PPT
function setupPptDragAndDrop(elementId, featureName, acceptTypes) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.addEventListener("dragover", (e) => {
    e.preventDefault();
    el.classList.add("bg-gray-100", "border-indigo-500");
  });
  el.addEventListener("dragleave", () => {
    el.classList.remove("bg-gray-100", "border-indigo-500");
  });
  el.addEventListener("drop", (e) => {
    e.preventDefault();
    el.classList.remove("bg-gray-100", "border-indigo-500");

    const files = Array.from(e.dataTransfer.files);
    let validFiles = [];
    let invalidFilesCount = 0;

    files.forEach((f) => {
      if (acceptTypes.some((t) => f.name.toLowerCase().endsWith(t))) {
        if (featureName === "PPT ke PDF" && f.size > 10 * 1024 * 1024)
          invalidFilesCount++;
        else validFiles.push(f);
      } else {
        invalidFilesCount++;
      }
    });

    if (invalidFilesCount > 0)
      setTimeout(
        () =>
          showInfo(
            `${invalidFilesCount} file ditolak (Format tidak sesuai / Ukuran > 10MB).`,
          ),
        300,
      );

    if (validFiles.length > 0) {
      if (featureName === "PPT ke PDF") {
        if (validFiles.length === 1) processPptToPdf(validFiles);
        else showMergeConfirmModal(validFiles, "PPT_TO_PDF");
      } else if (featureName === "Merge PPT") {
        if (validFiles.length >= 2) processMergePpt(validFiles);
        else
          setTimeout(
            () => showInfo("Pilih minimal 2 file presentasi yang valid."),
            invalidFilesCount > 0 ? 2500 : 300,
          );
      } else if (featureName === "PDF ke PPT") {
        if (validFiles.length === 1) processPdfToPpt(validFiles);
        else showMergeConfirmModal(validFiles, "PDF_TO_PPT");
      }
    }
  });
}
setupPptDragAndDrop("pptMergeBtn", "Merge PPT", [".ppt", ".pptx"]);
setupPptDragAndDrop("pptToPdfBtn", "PPT ke PDF", [".ppt", ".pptx"]);
setupPptDragAndDrop("pdfToPptBtn", "PDF ke PPT", [".pdf"]);

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    let reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = (error) => reject(error);
  });
}

// 1. Proses Menyatukan PPT
async function processMergePpt(files) {
  showLoading("Menyatukan PPT (Bisa memakan waktu 1-3 menit)...");
  try {
    let filesData = [];
    for (let file of files) {
      if (file.size > 8 * 1024 * 1024)
        throw new Error(`File ${file.name} terlalu besar.`);
      let base64 = await readFileAsBase64(file);
      filesData.push({
        fileName: file.name,
        mimeType: file.type,
        fileBase64: base64,
      });
    }

    let response = await fetch(GAS_URL, {
      method: "POST",
      body: JSON.stringify({ action: "MERGE_PPT", files: filesData }),
      headers: { "Content-Type": "text/plain;charset=utf-8" },
    });

    let result = await response.json();
    if (result.status === "success") {
      let pptxBlob = b64toBlob(
        result.fileBase64,
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      );
      saveAs(pptxBlob, result.fileName);
      hideLoading();
      showInfo("File PPT Berhasil disatukan!");
    } else {
      throw new Error(result.message);
    }
  } catch (error) {
    hideLoading();
    showInfo("Gagal menyatukan PPT. Pesan: " + error.message);
  }
}

// 2. Proses PPT ke PDF (Sekarang Mendukung Banyak File + Merge)
async function processPptToPdf(files) {
  showLoading(
    files.length > 1
      ? "Mengonversi & Menyatukan File ke PDF..."
      : "Mengunggah & Mengonversi...",
  );
  try {
    const { PDFDocument } = PDFLib;
    // Siapkan PDF utama jika file lebih dari 1
    const mergedPdf = files.length > 1 ? await PDFDocument.create() : null;

    for (let file of files) {
      let base64 = await readFileAsBase64(file);
      let payload = {
        action: "PPT_TO_PDF",
        fileName: file.name,
        mimeType: file.type,
        fileBase64: base64,
      };

      let response = await fetch(GAS_URL, {
        method: "POST",
        body: JSON.stringify(payload),
        headers: { "Content-Type": "text/plain;charset=utf-8" },
      });

      let result = await response.json();
      if (result.status === "success") {
        if (files.length > 1) {
          // Decode PDF hasil dari Google dan tempel ke file master
          const pdfBytes = Uint8Array.from(atob(result.pdfBase64), (c) =>
            c.charCodeAt(0),
          );
          const pdfDoc = await PDFDocument.load(pdfBytes);
          const copiedPages = await mergedPdf.copyPages(
            pdfDoc,
            pdfDoc.getPageIndices(),
          );
          copiedPages.forEach((page) => mergedPdf.addPage(page));
        } else {
          // Mode file tunggal langsung download
          let pdfBlob = b64toBlob(result.pdfBase64, "application/pdf");
          saveAs(pdfBlob, result.fileName);
        }
      } else {
        throw new Error(result.message);
      }
    }

    if (files.length > 1) {
      const mergedPdfFile = await mergedPdf.save();
      const blob = new Blob([mergedPdfFile], { type: "application/pdf" });
      saveAs(blob, `Merged_PPT_to_PDF_${Date.now()}.pdf`);
    }

    hideLoading();
    showInfo(
      files.length > 1
        ? "Berhasil dikonversi dan disatukan ke PDF!"
        : "Berhasil dikonversi ke PDF!",
    );
  } catch (error) {
    console.error(error);
    hideLoading();
    showInfo("Gagal konversi. Pesan: " + error.message);
  }
}

// 3. Proses PDF ke PPT (Sekarang Mendukung Banyak File + Merge)
async function processPdfToPpt(files) {
  showLoading(
    files.length > 1
      ? "Mengonversi & Menyatukan PDF ke Slide..."
      : "Mengonversi PDF ke Slide...",
  );
  try {
    let pptx = new PptxGenJS();

    for (let file of files) {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 2.0 });

        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        await page.render({ canvasContext: ctx, viewport: viewport }).promise;
        const imgData = canvas.toDataURL("image/jpeg", 0.8);

        let slide = pptx.addSlide();
        slide.addImage({ data: imgData, x: 0, y: 0, w: "100%", h: "100%" });
      }
    }

    let finalName =
      files.length > 1
        ? `Merged_PDF_to_PPT_${Date.now()}.pptx`
        : files[0].name.replace(/\.pdf$/i, ".pptx");
    await pptx.writeFile({ fileName: finalName });

    hideLoading();
    showInfo(
      files.length > 1
        ? "Berhasil! File PDF telah disatukan dan diubah menjadi PPT."
        : "Berhasil! File PDF telah diubah menjadi PPT.",
    );
  } catch (e) {
    console.error(e);
    hideLoading();
    showInfo("Gagal konversi PDF ke PPT: " + e.message);
  }
}

function b64toBlob(b64Data, contentType = "", sliceSize = 512) {
  const byteCharacters = atob(b64Data);
  const byteArrays = [];
  for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
    const slice = byteCharacters.slice(offset, offset + sliceSize);
    const byteNumbers = new Array(slice.length);
    for (let i = 0; i < slice.length; i++) byteNumbers[i] = slice.charCodeAt(i);
    const byteArray = new Uint8Array(byteNumbers);
    byteArrays.push(byteArray);
  }
  return new Blob(byteArrays, { type: contentType });
}

// Override renderUI
const originalRenderUI = renderUI;
renderUI = function () {
  originalRenderUI();
  updateFooterVisibility();
};

// ==========================================
// --- FITUR BARU: BANYAK FOTO TO PDF ---
// ==========================================
window.generateImageToPdf = async () => {
  showLoading("Menyiapkan file PDF...");
  await new Promise((r) => setTimeout(r, 100));

  try {
    const { PDFDocument } = PDFLib;
    const pdfDoc = await PDFDocument.create();

    for (let item of appData) {
      // Trik agar format apapun (termasuk webp/heic dari HP) masuk secara aman sebagai JPEG
      const img = new Image();
      img.src = item.dataUrl;
      await new Promise((r) => (img.onload = r));

      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const jpegBase64 = canvas.toDataURL("image/jpeg", 0.9).split(",")[1];

      const imageBytes = Uint8Array.from(atob(jpegBase64), (c) =>
        c.charCodeAt(0),
      );
      const embeddedImage = await pdfDoc.embedJpg(imageBytes);
      const page = pdfDoc.addPage([embeddedImage.width, embeddedImage.height]);
      page.drawImage(embeddedImage, {
        x: 0,
        y: 0,
        width: embeddedImage.width,
        height: embeddedImage.height,
      });
    }

    const pdfBytes = await pdfDoc.save();
    const blob = new Blob([pdfBytes], { type: "application/pdf" });
    saveAs(blob, `Foto_Dokumentasi_${Date.now()}.pdf`);

    hideLoading();
    showInfo("File PDF berhasil diunduh!");
  } catch (error) {
    console.error(error);
    hideLoading();
    showInfo("Gagal membuat PDF. Pastikan gambar valid.");
  }
};

// ==========================================
// --- SETUP DRAG & DROP GLOBAL UNTUK PDF & PPT ---
// ==========================================

// Setup Drag & Drop untuk Merge PDF
const pdfDropZone = document.getElementById("pdfDropZone");
if (pdfDropZone) {
  pdfDropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    pdfDropZone.classList.add("bg-red-100", "border-red-500");
  });
  pdfDropZone.addEventListener("dragleave", () => {
    pdfDropZone.classList.remove("bg-red-100", "border-red-500");
  });
  pdfDropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    pdfDropZone.classList.remove("bg-red-100", "border-red-500");

    const files = Array.from(e.dataTransfer.files);
    let invalidFilesCount = 0;
    let validFiles = [];

    files.forEach((f) => {
      if (
        f.type === "application/pdf" ||
        f.name.toLowerCase().endsWith(".pdf")
      ) {
        validFiles.push(f);
      } else {
        invalidFilesCount++;
      }
    });

    if (validFiles.length > 0) {
      pdfData.push(...validFiles);
      renderPdfUI();
    }

    if (invalidFilesCount > 0) {
      setTimeout(() => {
        showInfo(
          `${invalidFilesCount} file ditolak karena formatnya bukan PDF.`,
        );
      }, 300);
    }
  });
}
