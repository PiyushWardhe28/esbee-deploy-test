const ExcelJS = require('exceljs');
const fs = require('fs-extra');

const generateExcel = async (data, outputPath) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Activity Details');

    worksheet.columns = [
        { header: 'Field', key: 'field', width: 30 },
        { header: 'Value', key: 'value', width: 50 },
    ];

    for (const [key, value] of Object.entries(data)) {
        worksheet.addRow({ field: key, value });
    }

    await workbook.xlsx.writeFile(outputPath);
};

module.exports = { generateExcel }; // ✅ Changed to named export
