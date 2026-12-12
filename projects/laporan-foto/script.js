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

  // Artificial delay agar loading terlihat (opsional, untuk UX)
  await new Promise((r) => setTimeout(r, 500));

  const newItems = await Promise.all(
    fileArray.map(async (file) => {
      if (!file.type.startsWith("image/")) return null;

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
    })
  );

  appData = [...appData, ...newItems.filter((item) => item !== null)];

  renderUI();
  hideLoading();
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
      })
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
