const JSZip = require('jszip');
const fs = require('fs');
const path = require('path');
const PDFLib = require('pdf-lib');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const archiver = require('archiver');
const officegen = require('officegen');
const XLSX = require('xlsx');
const mammoth = require('mammoth');
const puppeteer = require('puppeteer');
const unoconv = require('unoconv-promise');
const docxPdf = require('docx-pdf');

async function convertDocxToPdf(docFilePath) {
    const outputPdfPath = docFilePath.replace(/\.docx$/, '.pdf');
    return new Promise((resolve, reject) => {
        docxPdf(docFilePath, outputPdfPath, (err) => {
            if (err) {
                reject(err);
            } else {
                fs.promises.readFile(outputPdfPath).then(resolve).catch(reject);
            }
        });
    });
}

async function convertDocToPdf(docFilePath) {
    const outputPdfPath = docFilePath.replace(/\.doc$/, '.pdf');
    await unoconv.convert(docFilePath, 'pdf', outputPdfPath);
    return fs.promises.readFile(outputPdfPath);
}

async function convertXlsToPdf(xlsFilePath) {
    const workbook = XLSX.readFile(xlsFilePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const sheetData = XLSX.utils.sheet_to_json(sheet, { header: 1 });

    const pdfDoc = new PDFDocument({ autoFirstPage: false });
    const tempPdfPath = path.join(__dirname, '../Zip', path.basename(xlsFilePath, path.extname(xlsFilePath)) + '.pdf');
    const pdfStream = fs.createWriteStream(tempPdfPath);
    pdfDoc.pipe(pdfStream);

    if (sheetData.length > 0) {
        pdfDoc.addPage();
    }

    const tableTop = 50;
    const tableLeft = 50;
    const tableWidth = 500;
    const tableHeight = 700;
    const cellPadding = 5;
    const rowHeight = 20;
    const columnWidth = tableWidth / sheetData[0].length;

    pdfDoc.fontSize(12).font('Helvetica-Bold');
    let y = tableTop;
    sheetData[0].forEach((header, index) => {
        pdfDoc.rect(tableLeft + columnWidth * index, y, columnWidth, rowHeight).stroke();
        pdfDoc.text(header, tableLeft + columnWidth * index + cellPadding, y + cellPadding);
    });

    y += rowHeight;
    pdfDoc.fontSize(10).font('Helvetica');
    sheetData.slice(1).forEach(row => {
        row.forEach((cell, index) => {
            pdfDoc.rect(tableLeft + columnWidth * index, y, columnWidth, rowHeight).stroke();
            pdfDoc.text(cell ? cell.toString() : '', tableLeft + columnWidth * index + cellPadding, y + cellPadding);
        });
        y += rowHeight;
    });

    pdfDoc.end();
    await new Promise(resolve => pdfStream.on('finish', resolve));

    const pdfBytes = await fs.promises.readFile(tempPdfPath);
    await fs.promises.unlink(tempPdfPath);
    return pdfBytes;
}

async function convertImageToPdf(imagePath) {
    const imgData = await fs.promises.readFile(imagePath);
    const imgDoc = new PDFDocument({ autoFirstPage: false });
    const tempOutputPath = path.join(__dirname, '../Zip', path.basename(imagePath, path.extname(imagePath)) + '.pdf');
    imgDoc.pipe(fs.createWriteStream(tempOutputPath));
    imgDoc.addPage();

    const pageWidth = imgDoc.page.width;
    const pageHeight = imgDoc.page.height;
    const margin = 72;

    const imgWidth = pageWidth - 2 * margin;
    const imgHeight = pageHeight - 2 * margin;

    imgDoc.image(imgData, margin, margin, { width: imgWidth, height: imgHeight });
    imgDoc.end();
    await new Promise(resolve => imgDoc.on('end', resolve));

    const imgPdfDoc = await PDFLib.PDFDocument.load(await fs.promises.readFile(tempOutputPath));
    await fs.promises.unlink(tempOutputPath);
    return imgPdfDoc;
}

async function combinePdfs(docFiles, xlsFiles, imageFiles, pdfFiles) {
    const combinedPdfDoc = await PDFLib.PDFDocument.create();

    for (const docFilePath of docFiles) {
        try {
            const fileExtension = path.extname(docFilePath).toLowerCase();
            let docPdfBytes;

            if (fileExtension === '.docx') {
                docPdfBytes = await convertDocxToPdf(docFilePath);
            } else if (fileExtension === '.doc') {
                docPdfBytes = await convertDocToPdf(docFilePath);
            } else {
                throw new Error(`Invalid file format for file: ${docFilePath}`);
            }

            const docPdfDoc = await PDFLib.PDFDocument.load(docPdfBytes);
            const copiedPages = await combinedPdfDoc.copyPages(docPdfDoc, docPdfDoc.getPageIndices());
            copiedPages.forEach(page => combinedPdfDoc.addPage(page));
        } catch (error) {
            console.error(`Failed to process file ${docFilePath}:`, error);
            continue;
        }
    }

    for (const xlsFilePath of xlsFiles) {
        try {
            const xlsPdfBytes = await convertXlsToPdf(xlsFilePath);
            const xlsPdfDoc = await PDFLib.PDFDocument.load(xlsPdfBytes);
            const copiedPages = await combinedPdfDoc.copyPages(xlsPdfDoc, xlsPdfDoc.getPageIndices());
            copiedPages.forEach(page => combinedPdfDoc.addPage(page));
        } catch (error) {
            console.error(`Failed to process XLS file ${xlsFilePath}:`, error);
        }
    }

    for (const imagePath of imageFiles) {
        try {
            const imgPdfDoc = await convertImageToPdf(imagePath);
            const copiedPage = await combinedPdfDoc.copyPages(imgPdfDoc, [0]);
            combinedPdfDoc.addPage(copiedPage[0]);
        } catch (error) {
            console.error(`Failed to process image file ${imagePath}:`, error);
        }
    }

    for (const pdfFilePath of pdfFiles) {
        try {
            const pdfDoc = await PDFLib.PDFDocument.load(await fs.promises.readFile(pdfFilePath));
            const copiedPages = await combinedPdfDoc.copyPages(pdfDoc, pdfDoc.getPageIndices());
            copiedPages.forEach(page => combinedPdfDoc.addPage(page));
        } catch (error) {
            console.error(`Failed to process PDF file ${pdfFilePath}:`, error);
        }
    }

    return combinedPdfDoc.save();
}

module.exports = { combinePdfs };