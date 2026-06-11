import html2canvas from 'html2canvas';

export function downloadInvoicePDF(elementId, invoiceNumber) {
  const element = document.getElementById(elementId);
  if (!element) {
    return Promise.reject(new Error(`Element with id ${elementId} not found`));
  }
  
  if (typeof window.html2pdf === 'undefined') {
    return Promise.reject(new Error('html2pdf library is not loaded. Please ensure it is present in index.html.'));
  }
  
  const opt = {
    margin:       0,
    filename:     `${invoiceNumber}.pdf`,
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { scale: 2, useCORS: true, allowTaint: true }, 
    jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' }
  };
  
  return window.html2pdf().set(opt).from(element).save();
}

export function getInvoicePDFBlob(elementId, invoiceNumber) {
  const element = document.getElementById(elementId);
  if (!element) {
    return Promise.reject(new Error(`Element with id ${elementId} not found`));
  }
  
  if (typeof window.html2pdf === 'undefined') {
    return Promise.reject(new Error('html2pdf library is not loaded. Please ensure it is present in index.html.'));
  }
  
  const opt = {
    margin:       0,
    filename:     `${invoiceNumber}.pdf`,
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { scale: 2, useCORS: true, allowTaint: true }, 
    jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' }
  };
  
  return window.html2pdf().set(opt).from(element).output('blob');
}

export function downloadInvoiceImage(elementId, invoiceNumber, format = 'jpg') {
  const element = document.getElementById(elementId);
  if (!element) {
    return Promise.reject(new Error(`Element with id ${elementId} not found`));
  }

  // Clone element to force render at full A4 resolution (794px width)
  const clone = element.cloneNode(true);
  
  // Apply hidden, fixed styles to guarantee exact A4 layout on all screens (mobile/desktop)
  clone.style.position = 'absolute';
  clone.style.top = '-9999px';
  clone.style.left = '-9999px';
  clone.style.width = '794px'; 
  clone.style.minHeight = '1123px';
  clone.style.padding = '48px'; // 3rem / p-12
  clone.style.fontSize = '14px'; // text-sm
  clone.style.backgroundColor = '#ffffff';

  // Strip responsive shrink classes
  clone.classList.remove('w-full', 'max-w-[210mm]', 'text-xs', 'p-6');
  clone.classList.add('w-[794px]', 'min-h-[1123px]', 'p-12', 'text-sm');

  // Strip UI corner fold
  const cornerFold = clone.querySelector('.corner-fold');
  if (cornerFold) cornerFold.remove();

  document.body.appendChild(clone);

  return html2canvas(clone, {
    scale: 2, // Double resolution for high-res JPG output
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff'
  }).then((canvas) => {
    document.body.removeChild(clone);

    const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
    const extension = format === 'png' ? 'png' : 'jpg';
    const imgData = canvas.toDataURL(mimeType, 0.98);

    const link = document.createElement('a');
    link.href = imgData;
    link.download = `${invoiceNumber}.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }).catch((err) => {
    if (document.body.contains(clone)) {
      document.body.removeChild(clone);
    }
    throw err;
  });
}
