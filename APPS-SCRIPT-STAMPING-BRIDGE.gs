/**
 * KNOWLEDGE PDF Stamping Service bridge.
 * Paste/adapt this into the Records Portal Apps Script when the Node service is hosted.
 *
 * Required Script Properties:
 * PDF_STAMPING_SERVICE_URL  = https://your-stamping-service.example.com/stamp
 * PDF_STAMPING_SERVICE_KEY  = same secret as STAMPING_SERVICE_KEY in the service
 * RECORDS_WORKSPACE_CALLBACK_URL = Records Workspace /exec callback URL
 * RECORDS_WORKSPACE_CALLBACK_SECRET = shared callback secret
 */

function requestExternalPdfStamping_(documentRecord, recordsPersonnel, stampOptions) {
  const props = PropertiesService.getScriptProperties();
  const serviceUrl = props.getProperty('PDF_STAMPING_SERVICE_URL');
  const serviceKey = props.getProperty('PDF_STAMPING_SERVICE_KEY');

  if (!serviceUrl || !serviceKey) {
    throw new Error('External PDF stamping service is not configured.');
  }

  const payload = {
    trackingNumber: documentRecord.trackingNumber || documentRecord.TrackingNumber,
    documentTitle: documentRecord.title || documentRecord.Title,
    documentType: documentRecord.documentType || documentRecord.DocumentType,
    sourceFileId: documentRecord.pdfFileId || documentRecord.FileId || documentRecord.sourceFileId,
    outputFolderId: documentRecord.stampedFolderId || documentRecord.outputFolderId,
    stampMode: stampOptions && stampOptions.stampMode,
    additionalDetailPages: stampOptions && stampOptions.additionalDetailPages,
    customPages: stampOptions && stampOptions.customPages,
    recordsPersonnel: {
      name: recordsPersonnel.name,
      designation: recordsPersonnel.designation,
      email: recordsPersonnel.email
    },
    stamp: {
      label: stampOptions && stampOptions.label,
      remarks: stampOptions && stampOptions.remarks,
      signatureDataUrl: recordsPersonnel.signatureDataUrl
    },
    callbackUrl: props.getProperty('RECORDS_WORKSPACE_CALLBACK_URL'),
    callbackSecret: props.getProperty('RECORDS_WORKSPACE_CALLBACK_SECRET')
  };

  const response = UrlFetchApp.fetch(serviceUrl, {
    method: 'post',
    contentType: 'application/json',
    headers: {
      'x-stamping-key': serviceKey
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  const text = response.getContentText();
  let result;
  try {
    result = JSON.parse(text);
  } catch (err) {
    throw new Error('Stamping service returned invalid JSON: ' + text.slice(0, 300));
  }

  if (!result.success) {
    throw new Error(result.message || 'External PDF stamping failed.');
  }

  return result;
}
