const PDFDocument = require('pdfkit');
const fs = require('fs-extra');

const generatePDF = (data, outputPath) => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument();
        const stream = fs.createWriteStream(outputPath);
        doc.pipe(stream);

        doc.fontSize(18).text('📄 Project Activity Report', { align: 'center' });
        doc.moveDown();

        for (const [key, value] of Object.entries(data)) {
            doc.fontSize(12).text(`${key}: ${value}`);
        }

        doc.end();

        stream.on('finish', resolve);
        stream.on('error', reject);
    });
};

module.exports = { generatePDF }; // ✅ Changed to named export
