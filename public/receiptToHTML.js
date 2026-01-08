// Convert receipt JSON format to HTML for printing
exports.convertReceiptToHTML = (receiptData) => {
  const applyStyles = (styles) => {
    if (!styles) return '';
    return Object.entries(styles)
      .map(([key, value]) => {
        // Convert camelCase to kebab-case
        const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
        return `${cssKey}: ${value}`;
      })
      .join('; ');
  };

  const renderElement = (element) => {
    const style = applyStyles(element.style);

    switch (element.type) {
      case 'text':
        return `<div style="${style}">${element.value || ''}</div>`;

      case 'image':
        return `<div style="text-align: ${element.position || 'center'}; ${style}">
          <img src="${element.path}" style="width: ${element.width}; height: ${element.height};" />
        </div>`;

      case 'table':
        const tableStyle = applyStyles(element.style);
        const headerStyle = applyStyles(element.tableHeaderStyle);
        const bodyStyle = applyStyles(element.tableBodyStyle);

        let tableHTML = `<table style="${tableStyle}">`;

        // Table header
        if (element.tableHeader) {
          tableHTML += '<thead><tr>';
          element.tableHeader.forEach(cell => {
            const cellStyle = applyStyles(cell.style);
            tableHTML += `<th style="${headerStyle}; ${cellStyle}">${cell.value || ''}</th>`;
          });
          tableHTML += '</tr></thead>';
        }

        // Table body
        if (element.tableBody) {
          tableHTML += '<tbody>';
          element.tableBody.forEach(row => {
            tableHTML += '<tr>';
            row.forEach(cell => {
              const cellStyle = applyStyles(cell.style);
              tableHTML += `<td style="${bodyStyle}; ${cellStyle}">${cell.value || ''}</td>`;
            });
            tableHTML += '</tr>';
          });
          tableHTML += '</tbody>';
        }

        tableHTML += '</table>';
        return tableHTML;

      default:
        return '';
    }
  };

  const htmlContent = receiptData.map(renderElement).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        @page {
          size: 79mm auto;
          margin: 0;
        }
        
        * {
          box-sizing: border-box;
        }
        
        body {
          margin: 0;
          padding: 8px 12px 30px 20px;
          font-family: 'Arial';
          font-size: 11px;
          width: 79mm;
          font-weight: bold;
          line-height: 1.2;
          color: #000;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
          overflow-wrap: break-word;
          word-wrap: break-word;
        }
        
        @media print {
          body {
            margin: 0;
            padding: 8px 12px 30px 20px;
            width: 79mm;
          }
        }
        
        img {
          max-width: 100%;
          height: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
          table-layout: fixed;
        }
        
        td, th {
          padding: 0;
          text-align: left;
          vertical-align: top;
        }
        
        .text-right {
           text-align: right;
        }
        
        .text-center {
           text-align: center;
        }
      </style>
    </head>
    <body>
      ${htmlContent}
    </body>
    </html>
  `;
};
