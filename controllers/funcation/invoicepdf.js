const path = require('path');
const fs = require('fs');

const PDFLib = require('pdf-lib');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const XLSX = require('xlsx');
const unoconv = require('unoconv-promise');
const docxPdf = require('docx-pdf');
const PDFKit = require('pdfkit');
const generateCombinedPdf = async (filePaths) => {
    const { pdfFiles, docFiles, xlsFiles, imageFiles } = filePaths;

  
    const basePath = path.join(__dirname,  '../../uploads');
    const zipDir = path.join(__dirname, '../Zip');

 
    const combinedPdfDoc = await PDFLib.PDFDocument.create();

  
                            // docx convert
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
                                    // doc convert
                                    
                            async function convertDocToPdf(docFilePath) {
                                const outputPdfPath = docFilePath.replace(/\.doc$/, '.pdf');
                                await unoconv.convert(docFilePath, 'pdf', outputPdfPath);
                                const pdfBuffer = await fs.promises.readFile(outputPdfPath);
                                return pdfBuffer;
                            }
                
                
                  // Convert and add DOC/DOCX files to the PDF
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
                        continue; // Skip the current file and proceed with the next one
                    }
                }
                
                 // Convert XLS to PDF
                for (const xlsFilePath of xlsFiles) {
                   
                    const workbook = XLSX.readFile(xlsFilePath);
                    const sheetName = workbook.SheetNames[0];
                    const sheet = workbook.Sheets[sheetName];
                    const sheetData = XLSX.utils.sheet_to_json(sheet, { header: 1 });
            
                    // Create a new PDF document using PDFKit
                    const pdfDoc = new PDFDocument({ autoFirstPage: false }); // Prevent automatic first page
                    const tempPdfPath =  path.extname(xlsFilePath);
                    const pdfStream = fs.createWriteStream(tempPdfPath);
                    pdfDoc.pipe(pdfStream);
            
                    // Add a page only if there is content
                    if (sheetData.length > 0) {
                        pdfDoc.addPage();
                    }
            
                   // Define table properties
                   const tableTop = 50;
                   const tableLeft = 50;
                   const tableWidth = 500;
                   const tableHeight = 700;
                   const cellPadding = 5;
                   const rowHeight = 20;
                   const columnWidth = tableWidth / sheetData[0].length;
        
                   // Draw table header
                   pdfDoc.fontSize(12).font('Helvetica-Bold');
                   let y = tableTop;
                   sheetData[0].forEach((header, index) => {
                       pdfDoc.rect(tableLeft + columnWidth * index, y, columnWidth, rowHeight).stroke();
                       pdfDoc.text(header, tableLeft + columnWidth * index + cellPadding, y + cellPadding);
                   });
        
                   y += rowHeight;
                   pdfDoc.fontSize(10).font('Helvetica');
                   
                   // Draw table rows
                   sheetData.slice(1).forEach(row => {
                       row.forEach((cell, index) => {
                           pdfDoc.rect(tableLeft + columnWidth * index, y, columnWidth, rowHeight).stroke();
                           pdfDoc.text(cell ? cell.toString() : '', tableLeft + columnWidth * index + cellPadding, y + cellPadding);
                       });
                       y += rowHeight;
                   });
               
                    pdfDoc.end();
            
                    // Wait for the PDFKit stream to finish writing
                    await new Promise(resolve => pdfStream.on('finish', resolve));
            
                    // Load the generated PDF with pdf-lib
                    const pdfBytes = await fs.promises.readFile(tempPdfPath);
                    const xlsPdfDoc = await PDFLib.PDFDocument.load(pdfBytes);
            
                    // Copy pages from xlsPdfDoc to combinedPdfDoc
                    const copiedPages = await combinedPdfDoc.copyPages(xlsPdfDoc, xlsPdfDoc.getPageIndices());
                    copiedPages.forEach(page => combinedPdfDoc.addPage(page));
            
                    // Clean up temporary file
                    await fs.promises.unlink(tempPdfPath);
                }
            
        
        
                // Add images to the PDF
                // for (const imagePath of imageFiles) {


                //     const imgData = await fs.promises.readFile(imagePath);
                //     const imgDoc = new PDFDocument({ autoFirstPage: false });
                //     const tempOutputPath = path.basename(imagePath);
                //     console.log('tempOutputPath',tempOutputPath);

                //     imgDoc.pipe(fs.createWriteStream(tempOutputPath));
                //     imgDoc.addPage();
        
                //     const pageWidth = imgDoc.page.width;
                //     const pageHeight = imgDoc.page.height;
                //     const margin = 72;
        
                //     const imgWidth = pageWidth - 2 * margin;
                //     const imgHeight = pageHeight - 2 * margin;
        
                //     imgDoc.image(imgData, margin, margin, { width: imgWidth, height: imgHeight });
                //     imgDoc.end();
                //     await new Promise(resolve => imgDoc.on('end', resolve));
        
                //     const imgPdfDoc = await PDFLib.PDFDocument.load(await fs.promises.readFile(tempOutputPath));
                //     const [copiedPage] = await combinedPdfDoc.copyPages(imgPdfDoc, [0]);
                //     combinedPdfDoc.addPage(copiedPage);
        
                //     await fs.promises.unlink(tempOutputPath);
                // }
        
                for (const imagePath of imageFiles) {
                    const imgData = await fs.promises.readFile(imagePath);
                    const imgDoc = new PDFKit({ autoFirstPage: false });
            
                    // Create a temporary output path
                       const tempOutputPath = path.basename(imagePath);
                    console.log('tempOutputPath',tempOutputPath);
            
                    const writeStream = fs.createWriteStream(tempOutputPath);
                    imgDoc.pipe(writeStream);
            
                    // Add a new page to the PDF
                    imgDoc.addPage();
                    const pageWidth = imgDoc.page.width;
                    const pageHeight = imgDoc.page.height;
                    const margin = 72;
            
                    const imgWidth = pageWidth - 2 * margin;
                    const imgHeight = pageHeight - 2 * margin;
            
                    // Add the image to the PDF
                    imgDoc.image(imgData, margin, margin, { width: imgWidth, height: imgHeight });
                    imgDoc.end();
            
                    // Wait for the PDF to finish writing
                    await new Promise(resolve => writeStream.on('finish', resolve));
            
                    // Load the temporary PDF and copy its page to the combined PDF document
                    const imgPdfDoc = await PDFLib.PDFDocument.load(await fs.promises.readFile(tempOutputPath));
                    const [copiedPage] = await combinedPdfDoc.copyPages(imgPdfDoc, [0]);
                    combinedPdfDoc.addPage(copiedPage);
            
                    // Clean up the temporary PDF
                    await fs.promises.unlink(tempOutputPath);
                }
        
                // Add existing PDFs to the combined PDF
                for (const pdfFilePath of pdfFiles) {
                    const pdfDoc = await PDFLib.PDFDocument.load(await fs.promises.readFile(pdfFilePath));
                    const copiedPages = await combinedPdfDoc.copyPages(pdfDoc, pdfDoc.getPageIndices());
                    copiedPages.forEach(page => combinedPdfDoc.addPage(page));
                }
             

    return combinedPdfDoc;
};

module.exports = { generateCombinedPdf };
