const { PDFDocument } = PDFLib;

let selectedFiles = [];

const pdfInput = document.getElementById('pdfInput');
const fileList = document.getElementById('fileList');
const mergeBtn = document.getElementById('mergeBtn');
const status = document.getElementById('status');

pdfInput.addEventListener('change', handleFileSelect);
mergeBtn.addEventListener('click', mergePDFs);

function handleFileSelect(event) {
    const files = Array.from(event.target.files);
    selectedFiles = [...selectedFiles, ...files];
    updateFileList();
    updateMergeButton();
}

function updateFileList() {
    fileList.innerHTML = '';
    
    if (selectedFiles.length === 0) {
        fileList.innerHTML = '<p style="text-align: center; color: #999;">Nenhum arquivo selecionado</p>';
        return;
    }

    selectedFiles.forEach((file, index) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.innerHTML = `
            <span>${file.name}</span>
            <button onclick="removeFile(${index})">Remover</button>
        `;
        fileList.appendChild(fileItem);
    });
}

function removeFile(index) {
    selectedFiles.splice(index, 1);
    updateFileList();
    updateMergeButton();
}

function updateMergeButton() {
    mergeBtn.disabled = selectedFiles.length < 2;
}

async function mergePDFs() {
    if (selectedFiles.length < 2) {
        showStatus('Selecione pelo menos 2 PDFs para unir', 'error');
        return;
    }

    showStatus('Unindo PDFs...', 'processing');
    mergeBtn.disabled = true;

    try {
        const mergedPdf = await PDFDocument.create();

        for (let i = 0; i < selectedFiles.length; i++) {
            const file = selectedFiles[i];
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
            copiedPages.forEach((page) => mergedPdf.addPage(page));
        }

        const mergedPdfBytes = await mergedPdf.save();
        downloadPDF(mergedPdfBytes);

        showStatus('PDFs unidos com sucesso! Download iniciado.', 'success');
        
        setTimeout(() => {
            selectedFiles = [];
            updateFileList();
            pdfInput.value = '';
            showStatus('', '');
        }, 3000);

    } catch (error) {
        console.error('Erro ao unir PDFs:', error);
        showStatus('Erro ao unir PDFs. Verifique se todos os arquivos são válidos.', 'error');
    } finally {
        updateMergeButton();
    }
}

function downloadPDF(pdfBytes) {
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pdfs-unidos-${Date.now()}.pdf`;
    link.click();
    URL.revokeObjectURL(url);
}

function showStatus(message, type) {
    status.textContent = message;
    status.className = `status ${type}`;
}